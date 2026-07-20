import { ButtonLink, EmptyState, Notice, StatCard } from "@/components/ui";
import { DashboardShell } from "@/components/dashboard-shell";
import { ChallengeStatusBadge } from "@/components/status-badges";
import { requireOrganization } from "@/lib/auth";
import { db } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export default async function OrgDashboardPage({
  searchParams
}: {
  searchParams: { welcome?: string; submitted?: string; resubmitted?: string };
}) {
  const { organization } = await requireOrganization();
  const challenges = await db.challenge.findMany({
    where: { organizationId: organization.id },
    orderBy: { createdAt: "desc" },
    include: {
      teams: {
        where: { status: "REGISTERED" },
        include: { members: { where: { status: "ACCEPTED" } } }
      }
    }
  });
  const pendingCount = challenges.filter((challenge) => challenge.status === "SUBMITTED_FOR_REVIEW").length;
  const approvedCount = challenges.filter((challenge) => challenge.status === "APPROVED").length;
  const activeCount = challenges.filter((challenge) => challenge.status === "ACTIVE").length;
  const actionChallenge =
    challenges.find((challenge) => ["REQUESTED_EDITS", "REJECTED", "DRAFT"].includes(challenge.status)) ||
    challenges.find((challenge) => challenge.status === "SUBMITTED_FOR_REVIEW") ||
    challenges.find((challenge) => challenge.status === "ACTIVE");
  const totalTeams = challenges.reduce((sum, challenge) => sum + challenge.teams.length, 0);

  return (
    <DashboardShell
      audience="organization"
      title={organization.organizationName}
      body={`${organization.organizationType.toLowerCase().replace(/_/g, " ")} account · ${organization.status.toLowerCase().replace(/_/g, " ")}`}
      actions={<ButtonLink href="/org/challenges/new">Create challenge</ButtonLink>}
    >
      <div className="space-y-4">
        {searchParams.welcome ? <Notice>Organization account created.</Notice> : null}
        {searchParams.submitted ? <Notice>Your challenge was submitted for review. It will appear publicly only if approved.</Notice> : null}
        {searchParams.resubmitted ? <Notice>Challenge edits submitted for review.</Notice> : null}
      </div>
      <section className="workspace-next-action">
        <div>
          <p>Next action</p>
          <h2>
            {!actionChallenge
              ? "Create your first student challenge."
              : ["REQUESTED_EDITS", "REJECTED", "DRAFT"].includes(actionChallenge.status)
                ? `Complete ${actionChallenge.title}.`
                : actionChallenge.status === "SUBMITTED_FOR_REVIEW"
                  ? `${actionChallenge.title} is awaiting platform review.`
                  : `Monitor participation in ${actionChallenge.title}.`}
          </h2>
          <span>
            {!actionChallenge
              ? "Turn a focused organizational problem into a brief with clear deliverables, dates, and evaluation criteria."
              : actionChallenge.status === "SUBMITTED_FOR_REVIEW"
                ? "The brief is not public yet. You can monitor its status here while the platform reviews it."
                : `${actionChallenge.teams.length} registered teams · submission deadline ${formatDate(actionChallenge.submissionDeadline)}.`}
          </span>
        </div>
        <ButtonLink
          href={
            !actionChallenge
              ? "/org/challenges/new"
              : ["REQUESTED_EDITS", "REJECTED", "DRAFT"].includes(actionChallenge.status)
                ? `/org/challenges/${actionChallenge.id}/edit`
                : `/org/challenges/${actionChallenge.id}`
          }
          variant="warm"
        >
          {!actionChallenge ? "Create challenge" : actionChallenge.status === "SUBMITTED_FOR_REVIEW" ? "View review status" : "Open challenge"}
        </ButtonLink>
      </section>
      <div className="workspace-metrics">
        <StatCard label="Challenges created" value={challenges.length} tone="blue" />
        <StatCard label="Pending review" value={pendingCount} tone="orange" />
        <StatCard label="Active" value={activeCount} tone="lavender" />
        <StatCard label="Registered teams" value={totalTeams} tone="pink" />
      </div>
      <div className="workspace-section">
        <div className="workspace-section__header">
          <h2>Challenge portfolio</h2>
          <span>{approvedCount} approved or scheduled</span>
        </div>
        {challenges.length ? (
          <div>
            {challenges.map((challenge) => {
              const acceptedParticipants = challenge.teams.reduce((sum, team) => sum + team.members.length, 0);
              const canEdit = ["DRAFT", "REJECTED", "REQUESTED_EDITS"].includes(challenge.status);
              return (
                <article key={challenge.id} className="workspace-row">
                    <div>
                      <ChallengeStatusBadge status={challenge.status} />
                      <h3 className="mt-3">{challenge.title}</h3>
                      <p>Created {formatDate(challenge.createdAt)}</p>
                    </div>
                    <div className="workspace-row__meta">
                      <span>Registration closes {formatDate(challenge.registrationCloseAt)}</span>
                      <span>Submission due {formatDate(challenge.submissionDeadline)}</span>
                      <span>{challenge.teams.length} teams · {acceptedParticipants} accepted participants</span>
                    </div>
                    <div className="workspace-row__actions">
                      <ButtonLink href={`/org/challenges/${challenge.id}`} variant="secondary" className="px-4 py-2">
                        View
                      </ButtonLink>
                      {canEdit ? (
                        <ButtonLink href={`/org/challenges/${challenge.id}/edit`} className="px-4 py-2">
                          Edit
                        </ButtonLink>
                      ) : null}
                    </div>
                </article>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="You have not created any challenges yet."
            body="Create your first challenge and submit it for admin review."
            actions={<ButtonLink href="/org/challenges/new" variant="warm">Create your first challenge</ButtonLink>}
          />
        )}
      </div>
    </DashboardShell>
  );
}
