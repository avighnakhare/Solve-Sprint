import { ButtonLink, EmptyState, StatCard } from "@/components/ui";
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
    pendingChallenges,
    recentAuditEvents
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
    }),
    db.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { user: { select: { email: true } } }
    })
  ]);

  return (
    <DashboardShell audience="admin" title="Review queue" body="Review challenge briefs, monitor public activity, and record award-backed results.">
      <section className="workspace-next-action">
        <div>
          <p>Queue priority</p>
          <h2>{pendingReviews ? `${pendingReviews} challenge ${pendingReviews === 1 ? "brief needs" : "briefs need"} review.` : "The challenge review queue is clear."}</h2>
          <span>Review completeness, deadlines, eligibility, deliverables, rubric totals, recognition terms, and youth-safety constraints before publication.</span>
        </div>
        {pendingChallenges[0] ? <ButtonLink href={`/admin/challenges/${pendingChallenges[0].id}`}>Review oldest brief</ButtonLink> : null}
      </section>
      <div className="workspace-metrics">
        <StatCard label="Total students" value={totalStudents} tone="blue" />
        <StatCard label="Total organizations" value={totalOrganizations} tone="green" />
        <StatCard label="Pending reviews" value={pendingReviews} tone="orange" />
        <StatCard label="Active challenges" value={activeChallenges} tone="teal" />
      </div>
      <section className="workspace-section">
        <div className="workspace-section__header">
          <h2>Pending challenge reviews</h2>
          <span>Oldest submitted brief first</span>
        </div>
        <div>
          {pendingChallenges.length ? (
            pendingChallenges.map((challenge) => (
              <article key={challenge.id} className="workspace-row">
                  <div>
                    <ChallengeStatusBadge status={challenge.status} />
                    <h3 className="mt-3">{challenge.title}</h3>
                    <p>{challenge.organization.organizationName}</p>
                  </div>
                  <div className="workspace-row__meta">
                    <span>Submitted {formatDate(challenge.createdAt)}</span>
                    <span>Registration closes {formatDate(challenge.registrationCloseAt)}</span>
                  </div>
                  <div className="workspace-row__actions">
                  <ButtonLink href={`/admin/challenges/${challenge.id}`} variant="secondary" className="px-4 py-2">
                    Review
                  </ButtonLink>
                  </div>
              </article>
            ))
          ) : (
            <EmptyState title="No pending reviews." body="Submitted organization challenges will appear here in submission order." />
          )}
        </div>
      </section>
      <section className="workspace-section">
        <div className="workspace-section__header">
          <h2>Operational record</h2>
          <span>{totalChallenges} challenges · {completedChallenges} completed · {totalTeams} teams · {totalAcceptedParticipants} accepted participants</span>
        </div>
        {recentAuditEvents.length ? (
          <table className="workspace-data-table">
            <thead>
              <tr><th>Time</th><th>Actor</th><th>Action</th><th>Target</th></tr>
            </thead>
            <tbody>
              {recentAuditEvents.map((event) => (
                <tr key={event.id}>
                  <td>{formatDate(event.createdAt)}</td>
                  <td>{event.user?.email || "System"}</td>
                  <td>{event.action.replace(/_/g, " ")}</td>
                  <td>{event.entityType}{event.entityId ? ` · ${event.entityId}` : ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p className="border-b border-slate-300 py-6 text-sm text-muted">No audit events have been recorded yet.</p>}
      </section>
    </DashboardShell>
  );
}
