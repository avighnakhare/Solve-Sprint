import { ArrowRight, ClipboardCheck } from "lucide-react";
import { ButtonLink, Card, EmptyState, StatCard } from "@/components/ui";
import { DashboardShell } from "@/components/dashboard-shell";
import { ChallengeStatusBadge } from "@/components/status-badges";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export default async function AdminPage() {
  await requireAdmin();
  const [
    totalStudents,
    totalOrganizations,
    totalChallenges,
    pendingReviews,
    activeChallenges,
    completedChallenges,
    totalTeams,
    totalAcceptedParticipants,
    pendingChallenges
  ] = await Promise.all([
    db.studentProfile.count(),
    db.organizationProfile.count(),
    db.challenge.count(),
    db.challenge.count({ where: { status: "SUBMITTED_FOR_REVIEW" } }),
    db.challenge.count({ where: { status: "ACTIVE" } }),
    db.challenge.count({ where: { status: "COMPLETED" } }),
    db.team.count({ where: { status: "REGISTERED" } }),
    db.teamMember.count({ where: { status: "ACCEPTED", team: { status: "REGISTERED" } } }),
    db.challenge.findMany({
      where: { status: "SUBMITTED_FOR_REVIEW" },
      orderBy: { createdAt: "asc" },
      include: { organization: true }
    })
  ]);

  return (
    <DashboardShell title="Admin" body="Review challenges, monitor activity, and add results.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total students" value={totalStudents} tone="blue" />
        <StatCard label="Total organizations" value={totalOrganizations} tone="green" />
        <StatCard label="Total challenges" value={totalChallenges} tone="lavender" />
        <StatCard label="Pending reviews" value={pendingReviews} tone="orange" />
        <StatCard label="Active challenges" value={activeChallenges} tone="teal" />
        <StatCard label="Completed challenges" value={completedChallenges} tone="navy" />
        <StatCard label="Total teams" value={totalTeams} tone="pink" />
        <StatCard label="Accepted participants" value={totalAcceptedParticipants} tone="slate" />
      </div>
      <section className="mt-10">
        <h2 className="text-xl font-semibold text-ink">Pending challenge reviews</h2>
        <div className="mt-4 space-y-4">
          {pendingChallenges.length ? (
            pendingChallenges.map((challenge) => (
              <Card key={challenge.id} className="border-slate-300/80 shadow-sm">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <ChallengeStatusBadge status={challenge.status} />
                    <h3 className="mt-3 text-xl font-semibold text-ink">{challenge.title}</h3>
                    <p className="mt-1 text-sm text-slate-600">{challenge.organization.organizationName} | Submitted {formatDate(challenge.createdAt)}</p>
                  </div>
                  <ButtonLink href={`/admin/challenges/${challenge.id}`} variant="secondary" className="px-4 py-2">
                    Review
                    <ArrowRight className="h-4 w-4" />
                  </ButtonLink>
                </div>
              </Card>
            ))
          ) : (
            <EmptyState title="No pending reviews." body="Submitted organization challenges will appear here." icon={<ClipboardCheck className="h-6 w-6" />} />
          )}
        </div>
      </section>
    </DashboardShell>
  );
}
