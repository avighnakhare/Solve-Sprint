import { notFound } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { ButtonLink, EmptyState, Notice } from "@/components/ui";
import { ChallengeStatusBadge } from "@/components/status-badges";
import { requireOrganization } from "@/lib/auth";
import { db } from "@/lib/prisma";
import { formatDateTime } from "@/lib/utils";

export default async function OrgChallengePage({ params }: { params: { id: string } }) {
  const { organization } = await requireOrganization();
  const challenge = await db.challenge.findFirst({
    where: { id: params.id, organizationId: organization.id },
    include: {
      teams: {
        include: { members: true, submission: true, awards: true },
        orderBy: { createdAt: "asc" }
      }
    }
  });
  if (!challenge) notFound();
  const canEdit = ["DRAFT", "REJECTED", "REQUESTED_EDITS"].includes(challenge.status);
  const submittedCount = challenge.teams.filter((team) => team.submission).length;

  return (
    <DashboardShell
      audience="organization"
      title={challenge.title}
      body={challenge.shortSummary}
      actions={
        <>
          <ButtonLink href="/org/dashboard" variant="secondary">Back to overview</ButtonLink>
          {canEdit ? <ButtonLink href={`/org/challenges/${challenge.id}/edit`}>Edit challenge</ButtonLink> : null}
        </>
      }
    >
      <section className="workspace-next-action">
        <div>
          <p>Workflow status</p>
          <h2><ChallengeStatusBadge status={challenge.status} /></h2>
          <span>
            {challenge.status === "SUBMITTED_FOR_REVIEW"
              ? "The brief is awaiting platform review and is not public yet."
              : challenge.status === "REQUESTED_EDITS"
                ? "Platform review returned changes. Address the notes and submit the brief again."
                : `${challenge.teams.length} teams registered · ${submittedCount} submissions received.`}
          </span>
        </div>
        {canEdit ? <ButtonLink href={`/org/challenges/${challenge.id}/edit`} variant="warm">Address brief</ButtonLink> : null}
      </section>

      {challenge.adminReviewNotes ? <div className="mt-6"><Notice tone="info">{challenge.adminReviewNotes}</Notice></div> : null}

      <div className="workspace-metrics">
        <div className="p-4"><p className="text-xs font-bold uppercase tracking-[.08em] text-muted">Registered teams</p><strong className="mt-2 block text-3xl">{challenge.teams.length}</strong></div>
        <div className="p-4"><p className="text-xs font-bold uppercase tracking-[.08em] text-muted">Submissions</p><strong className="mt-2 block text-3xl">{submittedCount}</strong></div>
        <div className="p-4"><p className="text-xs font-bold uppercase tracking-[.08em] text-muted">Registration closes</p><strong className="mt-2 block text-base">{formatDateTime(challenge.registrationCloseAt)}</strong></div>
        <div className="p-4"><p className="text-xs font-bold uppercase tracking-[.08em] text-muted">Submission deadline</p><strong className="mt-2 block text-base">{formatDateTime(challenge.submissionDeadline)}</strong></div>
      </div>

      <section className="workspace-section">
        <div className="workspace-section__header"><h2>Challenge brief</h2><span>Participant-facing content</span></div>
        <div className="grid gap-8 border-b border-slate-300 py-6 lg:grid-cols-2">
          <div><h3 className="font-semibold text-ink">Problem statement</h3><p className="mt-2 whitespace-pre-line text-sm leading-7 text-slate-700">{challenge.problemStatement}</p></div>
          <div><h3 className="font-semibold text-ink">Intended outcome</h3><p className="mt-2 whitespace-pre-line text-sm leading-7 text-slate-700">{challenge.goal}</p></div>
        </div>
      </section>

      <section className="workspace-section">
        <div className="workspace-section__header"><h2>Teams and submissions</h2><span>Only records for this organization’s challenge</span></div>
        {challenge.teams.length ? (
          <table className="workspace-data-table">
            <thead><tr><th>Team</th><th>Members</th><th>Submission</th><th>Recognition</th></tr></thead>
            <tbody>
              {challenge.teams.map((team) => (
                <tr key={team.id}>
                  <td><strong className="text-ink">{team.teamName}</strong></td>
                  <td>{team.members.filter((member) => member.status === "ACCEPTED").length} accepted · {team.members.filter((member) => member.status === "PENDING").length} pending</td>
                  <td>{team.submission ? <a className="font-semibold text-orange-900 underline" href={team.submission.submissionLink} target="_blank" rel="noreferrer">Open submitted work</a> : "Not submitted"}</td>
                  <td>{team.awards.length ? `${team.awards.length} recorded` : "None"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <EmptyState title="No teams have registered." body="Teams will appear here after eligible students register." />}
      </section>
    </DashboardShell>
  );
}
