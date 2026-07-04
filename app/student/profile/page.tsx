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
    <DashboardShell title="Student Profile" body="Your email is private. Profile visibility defaults to private.">
      <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-6">
          <Card className="bg-gradient-to-br from-white via-cream to-mint/50">
            <Badge tone={student.isPublic ? "green" : "orange"}>{student.isPublic ? "Public profile" : "Private profile"}</Badge>
            <h2 className="mt-4 text-xl font-semibold text-ink">{student.firstName} {student.lastName}</h2>
            <p className="mt-2 text-sm text-muted">{user.email}</p>
            <p className="mt-4 text-sm leading-6 text-slate-700">Your email remains private. Visibility only affects profile display fields when enabled.</p>
          </Card>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <StatCard label="Challenges joined" value={challengeIds.size} tone="blue" />
            <StatCard label="Teams joined" value={memberships.length} tone="green" />
            <StatCard label="Submissions completed" value={submissionCount} tone="orange" />
            <StatCard label="Awards earned" value={awardCount} tone="lavender" />
          </div>
        </div>
        <Card>
          <ProfileForm profile={student} />
        </Card>
      </div>
    </DashboardShell>
  );
}
