import Link from "next/link";
import { ArrowRight, CalendarDays, Layers3, UsersRound } from "lucide-react";
import { ChallengeStatusBadge, OrganizationTypeBadge } from "@/components/status-badges";
import { Card, ButtonLink, Badge } from "@/components/ui";
import { labelFor } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import type { Challenge, OrganizationProfile } from "@prisma/client";

type ChallengeCardProps = Challenge & {
  organization: OrganizationProfile;
  teamCount: number;
  participantCount: number;
};

export function ChallengeCard({ challenge }: { challenge: ChallengeCardProps }) {
  return (
    <Card className="group relative flex h-full overflow-hidden flex-col gap-5 transition duration-200 hover:-translate-y-1 hover:shadow-lift">
      <div className="absolute inset-x-0 top-0 h-2 bg-gradient-to-r from-orange via-blue to-green" />
      <div className="flex flex-wrap gap-2">
        <ChallengeStatusBadge status={challenge.status} />
        <OrganizationTypeBadge type={challenge.organization.organizationType} />
        <Badge tone="lavender">{labelFor(challenge.category)}</Badge>
      </div>
      <div>
        <Link href={`/challenges/${challenge.slug}`} className="text-xl font-semibold tracking-tight text-ink hover:text-teal">
          {challenge.title}
        </Link>
        <p className="mt-1 text-sm font-medium text-muted">{challenge.organization.organizationName}</p>
        <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-600">{challenge.shortSummary}</p>
      </div>
      <div className="grid gap-3 text-sm text-slate-700 sm:grid-cols-2">
        <div className="flex items-center gap-2 rounded-2xl bg-cream px-3 py-2">
          <CalendarDays className="h-4 w-4 text-orange-700" />
          Register by {formatDate(challenge.registrationCloseAt)}
        </div>
        <div className="flex items-center gap-2 rounded-2xl bg-sky/45 px-3 py-2">
          <CalendarDays className="h-4 w-4 text-sky-800" />
          Submit by {formatDate(challenge.submissionDeadline)}
        </div>
        <div className="flex items-center gap-2 rounded-2xl bg-mint/55 px-3 py-2">
          <UsersRound className="h-4 w-4 text-emerald-800" />
          Teams: {challenge.teamCount}
        </div>
        <div className="flex items-center gap-2 rounded-2xl bg-lavender/55 px-3 py-2">
          <UsersRound className="h-4 w-4 text-violet-800" />
          Participants: {challenge.participantCount}
        </div>
      </div>
      <div className="mt-auto flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="inline-flex items-center gap-2 text-sm font-medium text-slate-600">
          <Layers3 className="h-4 w-4 text-slate-500" />
          Team size {challenge.minTeamSize}-{challenge.maxTeamSize}
        </p>
        <ButtonLink href={`/challenges/${challenge.slug}`} variant="secondary" className="px-4 py-2">
          View Challenge
          <ArrowRight className="h-4 w-4" />
        </ButtonLink>
      </div>
    </Card>
  );
}
