import { Badge, Card, StatCard } from "@/components/ui";
import { DashboardShell } from "@/components/dashboard-shell";
import { ProfileForm } from "@/components/forms/profile-form";
import { requireStudent } from "@/lib/auth";
import { db } from "@/lib/prisma";

export default async function StudentProfilePage() {
  const { user, student } = await requireStudent();
  const memberships = await db.teamMember.findMany({
    where: { studentId: student.id, status: "ACCEPTED" },
    include: { team: { include: { submission: true, awards: true } } }
  });
  const challengeIds = new Set(memberships.map((membership) => membership.team.challengeId));
  const submissionCount = memberships.filter((membership) => membership.team.submission).length;
  const awardCount = memberships.reduce((sum, membership) => sum + membership.team.awards.length, 0);

  return (
    <DashboardShell audience="student" title="Student profile" body="Your email stays private. Profile visibility remains private unless you choose otherwise.">
      <section className="workspace-next-action">
        <div>
          <p>Privacy status</p>
          <h2>{student.isPublic ? "Your profile display is enabled." : "Your profile is private."}</h2>
          <span>Your email, school location, and operational account details are not shown on public challenge or recognition pages.</span>
        </div>
      </section>
      <div className="workspace-metrics">
        <StatCard label="Challenges joined" value={challengeIds.size} tone="blue" />
        <StatCard label="Teams joined" value={memberships.length} tone="green" />
        <StatCard label="Submissions" value={submissionCount} tone="orange" />
        <StatCard label="Awards earned" value={awardCount} tone="lavender" />
      </div>
      <div className="mt-10 grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
        <div className="space-y-6">
          <Card>
            <Badge tone={student.isPublic ? "green" : "orange"}>{student.isPublic ? "Public profile" : "Private profile"}</Badge>
            <h2 className="mt-4 text-xl font-semibold text-ink">{student.firstName} {student.lastName}</h2>
            <p className="mt-2 text-sm text-muted">{user.email}</p>
            <p className="mt-4 text-sm leading-6 text-slate-700">Visibility affects only future profile display fields. A public portfolio route is not currently available.</p>
          </Card>
        </div>
        <Card>
          <ProfileForm profile={student} />
        </Card>
      </div>
    </DashboardShell>
  );
}
