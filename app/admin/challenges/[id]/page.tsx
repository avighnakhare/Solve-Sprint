import { notFound } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { addAwardAction, adminChallengeAction } from "@/lib/actions";
import { awardTypes, labelFor } from "@/lib/constants";
import { ChallengeStatus } from "@/lib/db-types";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/prisma";
import { Button, ButtonLink, EmptyState, Notice } from "@/components/ui";
import { ChallengeStatusBadge } from "@/components/status-badges";
import { formatDateTime, parseJsonArray } from "@/lib/utils";

export default async function AdminChallengePage({
  params,
  searchParams
}: {
  params: { id: string };
  searchParams: {
    updated?: string;
    reasonRequired?: string;
    invalidTransition?: string;
    awardAdded?: string;
    awardError?: string;
    awardDuplicate?: string;
  };
}) {
  await requireAdmin();
  const [challenge, auditEvents] = await Promise.all([
    db.challenge.findUnique({
      where: { id: params.id },
      include: {
        organization: { include: { user: { select: { email: true } } } },
        teams: {
          include: { members: true, submission: true, awards: true },
          orderBy: { createdAt: "asc" }
        }
      }
    }),
    db.auditLog.findMany({
      where: { entityType: "Challenge", entityId: params.id },
      orderBy: { createdAt: "desc" },
      include: { user: { select: { email: true } } }
    })
  ]);
  if (!challenge) notFound();

  const deliverables = parseJsonArray(challenge.deliverables);
  const rubric = (() => {
    try {
      const parsed = JSON.parse(challenge.rubricJson);
      return Array.isArray(parsed) ? (parsed as { label: string; points: number }[]) : [];
    } catch {
      return [];
    }
  })();
  const submittedTeams = challenge.teams.filter((team) => team.submission);
  const awaitingDecision = challenge.status === ChallengeStatus.SUBMITTED_FOR_REVIEW;
  const canActivate = challenge.status === ChallengeStatus.APPROVED;
  const canClose = challenge.status === ChallengeStatus.APPROVED || challenge.status === ChallengeStatus.ACTIVE;
  const canComplete = challenge.status === ChallengeStatus.ACTIVE || challenge.status === ChallengeStatus.CLOSED;
  const canAward = challenge.submissionDeadline < new Date() && submittedTeams.length > 0;

  return (
    <DashboardShell
      audience="admin"
      title={challenge.title}
      body={`${challenge.organization.organizationName} · challenge review and operational record`}
      actions={<ButtonLink href="/admin" variant="secondary">Back to review queue</ButtonLink>}
    >
      <div className="space-y-3">
        {searchParams.updated ? <Notice>Challenge status updated and recorded.</Notice> : null}
        {searchParams.reasonRequired ? <Notice tone="error">A reason is required for requested changes or rejection.</Notice> : null}
        {searchParams.invalidTransition ? <Notice tone="error">That status transition is not permitted from the current state.</Notice> : null}
        {searchParams.awardAdded ? <Notice>Award added to the recognition record.</Notice> : null}
        {searchParams.awardError ? <Notice tone="error">Choose a submitted team, a supported award, and at least one point after submissions close.</Notice> : null}
        {searchParams.awardDuplicate ? <Notice tone="error">That team already has this award for this challenge.</Notice> : null}
      </div>

      <section className="workspace-next-action">
        <div>
          <p>Decision status</p>
          <h2><ChallengeStatusBadge status={challenge.status} /></h2>
          <span>
            {awaitingDecision
              ? "Review the brief, dates, eligibility, deliverables, rubric, recognition, and safety statements before choosing a decision."
              : "Only transitions permitted by the challenge state machine are available below."}
          </span>
        </div>
      </section>

      <div className="grid gap-8 pt-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <main className="min-w-0">
          <section className="workspace-section !mt-0">
            <div className="workspace-section__header"><h2>Organization record</h2><span>{challenge.organization.status}</span></div>
            <dl className="grid gap-5 border-b border-slate-300 py-5 sm:grid-cols-2">
              <div><dt className="text-xs font-bold uppercase tracking-[.08em] text-muted">Organization</dt><dd className="mt-1 text-sm text-ink">{challenge.organization.organizationName} · {labelFor(challenge.organization.organizationType)}</dd></div>
              <div><dt className="text-xs font-bold uppercase tracking-[.08em] text-muted">Representative</dt><dd className="mt-1 text-sm text-ink">{challenge.organization.contactFirstName} {challenge.organization.contactLastName}{challenge.organization.contactRole ? ` · ${challenge.organization.contactRole}` : ""}</dd></div>
              <div><dt className="text-xs font-bold uppercase tracking-[.08em] text-muted">Account email</dt><dd className="mt-1 text-sm text-ink">{challenge.organization.user.email}</dd></div>
              <div><dt className="text-xs font-bold uppercase tracking-[.08em] text-muted">Website</dt><dd className="mt-1 text-sm text-ink">{challenge.organization.website || "Not supplied"}</dd></div>
            </dl>
          </section>

          <section className="workspace-section">
            <div className="workspace-section__header"><h2>Participant-facing brief</h2><span>{labelFor(challenge.category)}</span></div>
            <div className="space-y-7 border-b border-slate-300 py-6 text-sm leading-7 text-slate-700">
              <div><h3 className="font-semibold text-ink">Summary</h3><p>{challenge.shortSummary}</p></div>
              <div><h3 className="font-semibold text-ink">Problem statement</h3><p className="whitespace-pre-line">{challenge.problemStatement}</p></div>
              <div><h3 className="font-semibold text-ink">Background</h3><p className="whitespace-pre-line">{challenge.background}</p></div>
              <div><h3 className="font-semibold text-ink">Intended outcome</h3><p className="whitespace-pre-line">{challenge.goal}</p></div>
              <div><h3 className="font-semibold text-ink">Deliverables</h3><p>{deliverables.length ? deliverables.join(" · ") : "None supplied"}</p></div>
            </div>
          </section>

          <section className="workspace-section">
            <div className="workspace-section__header"><h2>Evaluation rubric</h2><span>{rubric.reduce((sum, item) => sum + item.points, 0)} total points</span></div>
            <table className="workspace-data-table">
              <thead><tr><th>Criterion</th><th>Weight</th></tr></thead>
              <tbody>{rubric.map((item) => <tr key={item.label}><td>{item.label}</td><td>{item.points}</td></tr>)}</tbody>
            </table>
          </section>

          <section className="workspace-section">
            <div className="workspace-section__header"><h2>Teams and submissions</h2><span>{challenge.teams.length} registered</span></div>
            {challenge.teams.length ? (
              <table className="workspace-data-table">
                <thead><tr><th>Team</th><th>Members</th><th>Submission</th><th>Awards</th></tr></thead>
                <tbody>
                  {challenge.teams.map((team) => (
                    <tr key={team.id}>
                      <td><strong className="text-ink">{team.teamName}</strong></td>
                      <td>{team.members.filter((member) => member.status === "ACCEPTED").length} accepted · {team.members.filter((member) => member.status === "PENDING").length} pending</td>
                      <td>{team.submission ? <a href={team.submission.submissionLink} className="font-semibold text-orange-900 underline" target="_blank" rel="noreferrer">Open work</a> : "Not submitted"}</td>
                      <td>{team.awards.length ? team.awards.map((award) => labelFor(award.awardType)).join(", ") : "None"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <EmptyState title="No registered teams." body="Teams will appear here after student registration." />}
          </section>

          <section className="workspace-section">
            <div className="workspace-section__header"><h2>Decision history</h2><span>{auditEvents.length} recorded events</span></div>
            {auditEvents.length ? (
              <table className="workspace-data-table">
                <thead><tr><th>Time</th><th>Actor</th><th>Action</th></tr></thead>
                <tbody>{auditEvents.map((event) => <tr key={event.id}><td>{formatDateTime(event.createdAt)}</td><td>{event.user?.email || "System"}</td><td>{event.action.replace(/_/g, " ")}</td></tr>)}</tbody>
              </table>
            ) : <p className="border-b border-slate-300 py-6 text-sm text-muted">No decisions have been recorded for this challenge.</p>}
          </section>
        </main>

        <aside className="space-y-6">
          <section className="rounded-lg border border-slate-300 bg-white p-5">
            <h2 className="text-lg font-semibold text-ink">Timeline</h2>
            <dl className="mt-4 space-y-4 text-sm">
              <div><dt className="text-muted">Registration opens</dt><dd className="font-semibold text-ink">{formatDateTime(challenge.registrationOpenAt)}</dd></div>
              <div><dt className="text-muted">Registration closes</dt><dd className="font-semibold text-ink">{formatDateTime(challenge.registrationCloseAt)}</dd></div>
              <div><dt className="text-muted">Submission deadline</dt><dd className="font-semibold text-ink">{formatDateTime(challenge.submissionDeadline)}</dd></div>
              <div><dt className="text-muted">Recognition date</dt><dd className="font-semibold text-ink">{formatDateTime(challenge.winnerAnnouncementAt)}</dd></div>
            </dl>
          </section>

          <section className="rounded-lg border border-slate-300 bg-white p-5">
            <h2 className="text-lg font-semibold text-ink">Review actions</h2>
            <form action={adminChallengeAction} className="mt-4 space-y-3">
              <input type="hidden" name="challengeId" value={challenge.id} />
              {awaitingDecision ? (
                <label className="block">
                  <span className="text-sm font-semibold text-slate-800">Change request or rejection reason</span>
                  <textarea name="reason" className="field-focus mt-2 min-h-28 w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
                </label>
              ) : null}
              <div className="grid gap-2">
                {awaitingDecision ? <>
                  <Button name="intent" value="approve" type="submit">Approve brief</Button>
                  <Button name="intent" value="request_edits" type="submit" variant="secondary">Request changes</Button>
                  <Button name="intent" value="reject" type="submit" variant="danger">Reject publication</Button>
                </> : null}
                {canActivate ? <Button name="intent" value="mark_active" type="submit">Open registration</Button> : null}
                {canClose ? <Button name="intent" value="mark_closed" type="submit" variant="secondary">Close challenge</Button> : null}
                {canComplete ? <Button name="intent" value="mark_completed" type="submit" variant="secondary">Mark completed</Button> : null}
              </div>
            </form>
          </section>

          <section className="rounded-lg border border-slate-300 bg-white p-5">
            <h2 className="text-lg font-semibold text-ink">Record recognition</h2>
            {canAward ? (
              <form action={addAwardAction} className="mt-4 space-y-4">
                <input type="hidden" name="challengeId" value={challenge.id} />
                <label className="block"><span className="text-sm font-semibold text-slate-800">Submitted team</span><select name="teamId" className="field-focus mt-2 min-h-12 w-full rounded-md border border-slate-300 px-3">{submittedTeams.map((team) => <option key={team.id} value={team.id}>{team.teamName}</option>)}</select></label>
                <label className="block"><span className="text-sm font-semibold text-slate-800">Award</span><select name="awardType" className="field-focus mt-2 min-h-12 w-full rounded-md border border-slate-300 px-3">{awardTypes.map((award) => <option key={award.value} value={award.value}>{award.label}</option>)}</select></label>
                <label className="block"><span className="text-sm font-semibold text-slate-800">Award points</span><input name="points" type="number" min={1} defaultValue={10} className="field-focus mt-2 min-h-12 w-full rounded-md border border-slate-300 px-3" /></label>
                <label className="block"><span className="text-sm font-semibold text-slate-800">Recognition comment</span><textarea name="judgeComment" className="field-focus mt-2 min-h-24 w-full rounded-md border border-slate-300 px-3 py-2" /></label>
                <Button type="submit">Add award</Button>
              </form>
            ) : <p className="mt-3 text-sm leading-6 text-muted">Awards become available after submissions close and at least one team has submitted work.</p>}
          </section>
        </aside>
      </div>
    </DashboardShell>
  );
}
