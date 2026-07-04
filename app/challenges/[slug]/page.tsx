import { notFound } from "next/navigation";
import { ArrowRight, CalendarDays, CheckCircle2, Layers3, Trophy, UsersRound } from "lucide-react";
import { Badge, ButtonLink, Card, Notice, PageHeader } from "@/components/ui";
import { ChallengeStatusBadge, OrganizationTypeBadge } from "@/components/status-badges";
import { db } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getChallengeCounts, isRegistrationOpen, publicChallengeStatuses, userTeamForChallenge } from "@/lib/challenges";
import { labelFor } from "@/lib/constants";
import { formatDateTime, parseJsonArray } from "@/lib/utils";
import { Role } from "@/lib/db-types";

export default async function ChallengeDetailPage({ params }: { params: { slug: string } }) {
  const challenge = await db.challenge.findFirst({
    where: { slug: params.slug, status: { in: publicChallengeStatuses } },
    include: { organization: true }
  });
  if (!challenge) notFound();

  const user = await getCurrentUser();
  const counts = await getChallengeCounts(challenge.id);
  const deliverables = parseJsonArray(challenge.deliverables);
  const rubric = (() => {
    try {
      return JSON.parse(challenge.rubricJson) as { label: string; points: number }[];
    } catch {
      return [];
    }
  })();
  const existingTeam =
    user?.studentProfile ? await userTeamForChallenge(challenge.id, user.studentProfile.id, user.email) : null;
  const registrationOpen = isRegistrationOpen(challenge);

  let action = null;
  if (!user) {
    action = <ButtonLink href={`/login?next=/challenges/${challenge.slug}`}>Log in to register</ButtonLink>;
  } else if (user.organizationProfile && user.effectiveRole !== Role.ADMIN) {
    action = <Notice tone="info">Organization accounts cannot join challenges.</Notice>;
  } else if (existingTeam) {
    action = <ButtonLink href="/student/my-challenges">View My Challenge</ButtonLink>;
  } else if (challenge.status === "COMPLETED") {
    action = <ButtonLink href="/leaderboard">View results</ButtonLink>;
  } else if (registrationOpen && user.studentProfile) {
    action = (
      <ButtonLink href={`/challenges/${challenge.slug}/register`}>
        Register Team
        <ArrowRight className="h-4 w-4" />
      </ButtonLink>
    );
  } else {
    action = <Notice tone="info">Registration closed</Notice>;
  }

  return (
    <section className="bg-mist py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-orange/20 bg-gradient-to-br from-white via-cream to-sky/45 p-6 shadow-card sm:p-8">
          <PageHeader
            eyebrow={labelFor(challenge.category)}
            title={challenge.title}
            body={challenge.shortSummary}
            actions={action}
          />
          <div className="mt-6 flex flex-wrap gap-2">
            <ChallengeStatusBadge status={challenge.status} />
            <OrganizationTypeBadge type={challenge.organization.organizationType} />
            <Badge tone="lavender">{labelFor(challenge.category)}</Badge>
          </div>
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_0.8fr]">
          <div className="space-y-6">
            <Card>
              <h2 className="text-2xl font-semibold tracking-tight text-ink">Problem statement</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-700">{challenge.problemStatement}</p>
              <h2 className="mt-8 text-xl font-semibold text-ink">Background/context</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-700">{challenge.background}</p>
              <h2 className="mt-8 text-xl font-semibold text-ink">Deliverables</h2>
              <ul className="mt-3 grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
                {deliverables.map((item) => (
                  <li key={item} className="flex gap-2 rounded-2xl border border-slate-200 bg-cream/60 p-3">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-teal" />
                    {item}
                  </li>
                ))}
              </ul>
              {challenge.eligibilityNotes ? (
                <>
                  <h2 className="mt-8 text-xl font-semibold text-ink">Eligibility notes</h2>
                  <p className="mt-3 text-sm leading-7 text-slate-700">{challenge.eligibilityNotes}</p>
                </>
              ) : null}
            </Card>
            <Card>
              <h2 className="text-xl font-semibold text-ink">Rubric</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {rubric.map((item) => (
                  <div key={item.label} className="rounded-2xl border border-slate-200 bg-gradient-to-br from-white to-lavender/50 p-4">
                    <p className="text-sm font-semibold text-ink">{item.label}</p>
                    <p className="mt-1 text-sm text-slate-600">{item.points} points</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
          <aside className="space-y-6">
            <Card className="lg:sticky lg:top-24">
              <h2 className="text-lg font-semibold text-ink">{challenge.organization.organizationName}</h2>
              <p className="mt-2 text-sm text-slate-600">{labelFor(challenge.organization.organizationType)}</p>
              <div className="mt-6 space-y-4 text-sm text-slate-700">
                <p className="flex items-center gap-2 rounded-2xl bg-mint/60 px-3 py-2"><UsersRound className="h-4 w-4 text-emerald-800" /> Teams: {counts.teams}</p>
                <p className="flex items-center gap-2 rounded-2xl bg-sky/50 px-3 py-2"><UsersRound className="h-4 w-4 text-sky-800" /> Participants: {counts.participants}</p>
                <p className="flex items-center gap-2 rounded-2xl bg-peach/65 px-3 py-2"><Layers3 className="h-4 w-4 text-orange-900" /> Team size: {challenge.minTeamSize}-{challenge.maxTeamSize}</p>
              </div>
              <div className="mt-6">{action}</div>
            </Card>
            <Card>
              <h2 className="text-lg font-semibold text-ink">Timeline</h2>
              <div className="mt-4 space-y-3 text-sm text-slate-700">
                <p className="flex gap-2"><CalendarDays className="h-4 w-4 text-teal" /> Opens: {formatDateTime(challenge.registrationOpenAt)}</p>
                <p className="flex gap-2"><CalendarDays className="h-4 w-4 text-teal" /> Registration closes: {formatDateTime(challenge.registrationCloseAt)}</p>
                <p className="flex gap-2"><CalendarDays className="h-4 w-4 text-coral" /> Submission deadline: {formatDateTime(challenge.submissionDeadline)}</p>
                <p className="flex gap-2"><CalendarDays className="h-4 w-4 text-slate-500" /> Judging starts: {formatDateTime(challenge.judgingStartsAt)}</p>
                <p className="flex gap-2"><Trophy className="h-4 w-4 text-amber-500" /> Winner announcement: {formatDateTime(challenge.winnerAnnouncementAt)}</p>
              </div>
            </Card>
            <Card>
              <h2 className="text-lg font-semibold text-ink">Prize / Recognition</h2>
              <p className="mt-3 text-sm leading-6 text-slate-700">{challenge.prizeDescription || "Recognition details will be shared by the organization."}</p>
              {challenge.recognitionDescription ? <p className="mt-3 text-sm leading-6 text-slate-700">{challenge.recognitionDescription}</p> : null}
            </Card>
          </aside>
        </div>
      </div>
    </section>
  );
}
