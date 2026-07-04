import { notFound } from "next/navigation";
import { addAwardAction, adminChallengeAction } from "@/lib/actions";
import { awardTypes, labelFor } from "@/lib/constants";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/prisma";
import { Badge, Button, Card, Notice, PageHeader } from "@/components/ui";
import { ChallengeStatusBadge, OrganizationTypeBadge } from "@/components/status-badges";
import { formatDateTime } from "@/lib/utils";

export default async function AdminChallengePage({
  params,
  searchParams
}: {
  params: { id: string };
  searchParams: { updated?: string; reasonRequired?: string; awardAdded?: string; awardError?: string };
}) {
  await requireAdmin();
  const challenge = await db.challenge.findUnique({
    where: { id: params.id },
    include: {
      organization: true,
      teams: {
        include: {
          members: true,
          submission: true,
          awards: true
        },
        orderBy: { createdAt: "asc" }
      }
    }
  });
  if (!challenge) notFound();

  return (
    <section className="bg-mist py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-card sm:p-8">
          <PageHeader
            eyebrow="Admin Review"
            title={challenge.title}
            body={`${challenge.organization.organizationName} submitted this challenge.`}
          />
        </div>
        <div className="mt-6 space-y-3">
          {searchParams.updated ? <Notice>Challenge status updated.</Notice> : null}
          {searchParams.reasonRequired ? <Notice tone="error">A reason is required for rejection or requested edits.</Notice> : null}
          {searchParams.awardAdded ? <Notice>Award added.</Notice> : null}
          {searchParams.awardError ? <Notice tone="error">Award could not be added. Choose a registered team and valid points.</Notice> : null}
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_0.75fr]">
          <div className="space-y-6">
            <Card>
              <div className="flex flex-wrap gap-2">
                <ChallengeStatusBadge status={challenge.status} />
                <OrganizationTypeBadge type={challenge.organization.organizationType} />
              </div>
              <h2 className="mt-6 text-xl font-semibold text-ink">Full challenge</h2>
              <p className="mt-3 text-sm leading-7 text-slate-700">{challenge.shortSummary}</p>
              <h3 className="mt-6 font-semibold text-ink">Problem statement</h3>
              <p className="mt-2 whitespace-pre-line text-sm leading-7 text-slate-700">{challenge.problemStatement}</p>
              <h3 className="mt-6 font-semibold text-ink">Background</h3>
              <p className="mt-2 whitespace-pre-line text-sm leading-7 text-slate-700">{challenge.background}</p>
              <h3 className="mt-6 font-semibold text-ink">Goal</h3>
              <p className="mt-2 whitespace-pre-line text-sm leading-7 text-slate-700">{challenge.goal}</p>
            </Card>
            <Card>
              <h2 className="text-xl font-semibold text-ink">Teams and submissions</h2>
              <div className="mt-5 space-y-4">
                {challenge.teams.length ? (
                  challenge.teams.map((team) => (
                    <div key={team.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                      <h3 className="font-semibold text-ink">{team.teamName}</h3>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <Badge tone="green">Accepted: {team.members.filter((member) => member.status === "ACCEPTED").length}</Badge>
                        <Badge tone="orange">Pending: {team.members.filter((member) => member.status === "PENDING").length}</Badge>
                      </div>
                      {team.submission ? (
                        <div className="mt-3 rounded-2xl bg-white p-4 text-sm text-slate-700">
                          <p className="font-semibold">{team.submission.title}</p>
                          <p className="mt-1">{team.submission.summary}</p>
                          <a href={team.submission.submissionLink} className="mt-2 inline-flex font-semibold text-teal" target="_blank" rel="noreferrer">
                            Open submission
                          </a>
                        </div>
                      ) : (
                        <p className="mt-3 text-sm text-slate-500">No submission yet.</p>
                      )}
                    </div>
                  ))
                ) : (
                <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-5 text-sm text-muted">No registered teams yet.</p>
                )}
              </div>
            </Card>
          </div>
          <aside className="space-y-6">
            <Card>
              <h2 className="text-xl font-semibold text-ink">Review actions</h2>
              <div className="mt-4 grid gap-3 text-sm text-slate-700">
                <p>Registration opens: {formatDateTime(challenge.registrationOpenAt)}</p>
                <p>Registration closes: {formatDateTime(challenge.registrationCloseAt)}</p>
                <p>Submission deadline: {formatDateTime(challenge.submissionDeadline)}</p>
                <p>Winner announcement: {formatDateTime(challenge.winnerAnnouncementAt)}</p>
              </div>
              <form action={adminChallengeAction} className="mt-5 space-y-3">
                <input type="hidden" name="challengeId" value={challenge.id} />
                <textarea name="reason" placeholder="Reason for rejection or requested edits" className="field-focus min-h-24 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" />
                <div className="grid gap-2 sm:grid-cols-2">
                  <Button name="intent" value="approve" type="submit">Approve</Button>
                  <Button name="intent" value="request_edits" type="submit" variant="secondary">Request edits</Button>
                  <Button name="intent" value="reject" type="submit" variant="danger">Reject</Button>
                  <Button name="intent" value="mark_active" type="submit" variant="secondary">Mark active</Button>
                  <Button name="intent" value="mark_closed" type="submit" variant="secondary">Mark closed</Button>
                  <Button name="intent" value="mark_completed" type="submit" variant="secondary">Mark completed</Button>
                </div>
              </form>
            </Card>
            <Card>
              <h2 className="text-xl font-semibold text-ink">Add award/result</h2>
              {challenge.teams.length ? (
                <form action={addAwardAction} className="mt-5 space-y-4">
                  <input type="hidden" name="challengeId" value={challenge.id} />
                  <label className="block">
                    <span className="text-sm font-semibold text-slate-800">Team</span>
                    <select name="teamId" className="field-focus mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm">
                      {challenge.teams.map((team) => <option key={team.id} value={team.id}>{team.teamName}</option>)}
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-sm font-semibold text-slate-800">Award type</span>
                    <select name="awardType" className="field-focus mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm">
                      {awardTypes.map((award) => <option key={award.value} value={award.value}>{award.label}</option>)}
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-sm font-semibold text-slate-800">Points</span>
                    <input name="points" type="number" min={0} defaultValue={10} className="field-focus mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" />
                  </label>
                  <label className="block">
                    <span className="text-sm font-semibold text-slate-800">Judge comment optional</span>
                    <textarea name="judgeComment" className="field-focus mt-2 min-h-24 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" />
                  </label>
                  <Button type="submit">Add award</Button>
                </form>
              ) : (
                <p className="mt-4 text-sm text-slate-600">Awards can be added after real teams register.</p>
              )}
            </Card>
            <Card>
              <h2 className="text-xl font-semibold text-ink">Current awards</h2>
              <div className="mt-4 space-y-3">
                {challenge.teams.flatMap((team) => team.awards.map((award) => ({ ...award, teamName: team.teamName }))).length ? (
                  challenge.teams.flatMap((team) => team.awards.map((award) => (
                    <div key={award.id} className="rounded-2xl border border-slate-200 bg-white p-4 text-sm shadow-sm">
                      <p className="font-semibold text-ink">{team.teamName}</p>
                      <p className="mt-1 text-slate-600">{labelFor(award.awardType)} - {award.points} points</p>
                    </div>
                  )))
                ) : (
                  <p className="text-sm text-slate-600">No awards yet.</p>
                )}
              </div>
            </Card>
          </aside>
        </div>
      </div>
    </section>
  );
}
