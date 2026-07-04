import { notFound } from "next/navigation";
import { Badge, ButtonLink, Card, EmptyState, PageHeader } from "@/components/ui";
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
        include: {
          members: true,
          submission: true,
          awards: true
        }
      }
    }
  });
  if (!challenge) notFound();
  const canEdit = ["DRAFT", "REJECTED", "REQUESTED_EDITS"].includes(challenge.status);

  return (
    <section className="bg-mist py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-orange/20 bg-gradient-to-br from-white via-cream to-sky/40 p-6 shadow-card sm:p-8">
          <PageHeader
            eyebrow="Organization Challenge"
            title={challenge.title}
            body={challenge.shortSummary}
            actions={canEdit ? <ButtonLink href={`/org/challenges/${challenge.id}/edit`} variant="warm">Edit Challenge</ButtonLink> : null}
          />
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_0.8fr]">
          <Card>
            <ChallengeStatusBadge status={challenge.status} />
            {challenge.adminReviewNotes ? (
              <p className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">{challenge.adminReviewNotes}</p>
            ) : null}
            <h2 className="mt-6 text-xl font-semibold text-ink">Problem statement</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-700">{challenge.problemStatement}</p>
            <h2 className="mt-6 text-xl font-semibold text-ink">Timeline</h2>
            <div className="mt-3 grid gap-3 text-sm text-slate-700 sm:grid-cols-2">
              <p className="rounded-2xl bg-cream px-3 py-2">Registration opens: {formatDateTime(challenge.registrationOpenAt)}</p>
              <p className="rounded-2xl bg-sky/50 px-3 py-2">Registration closes: {formatDateTime(challenge.registrationCloseAt)}</p>
              <p className="rounded-2xl bg-mint/60 px-3 py-2">Submission deadline: {formatDateTime(challenge.submissionDeadline)}</p>
              <p className="rounded-2xl bg-lavender/55 px-3 py-2">Winner announcement: {formatDateTime(challenge.winnerAnnouncementAt)}</p>
            </div>
          </Card>
          <Card>
            <h2 className="text-xl font-semibold text-ink">Teams and submissions</h2>
            <div className="mt-5 space-y-4">
              {challenge.teams.length ? (
                challenge.teams.map((team) => (
                  <div key={team.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <h3 className="font-semibold text-ink">{team.teamName}</h3>
                    <Badge tone="green" className="mt-2">Accepted members: {team.members.filter((member) => member.status === "ACCEPTED").length}</Badge>
                    {team.submission ? (
                      <div className="mt-3 text-sm text-slate-700">
                        <p className="font-semibold">{team.submission.title}</p>
                        <a href={team.submission.submissionLink} className="text-teal" target="_blank" rel="noreferrer">Open submission</a>
                      </div>
                    ) : (
                      <p className="mt-3 text-sm text-slate-500">No submission yet.</p>
                    )}
                  </div>
                ))
              ) : (
                <EmptyState title="No teams yet." body="Teams will appear here after students register." />
              )}
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
