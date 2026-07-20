import type { Metadata } from "next";
import { ChallengeCard } from "@/components/challenge-card";
import { ChallengeDirectoryHero } from "@/components/challenges/challenge-directory-hero";
import { ChallengeToolbar } from "@/components/challenges/challenge-toolbar";
import { categoryOptions, organizationTypeOptions } from "@/lib/constants";
import {
  getChallengeCards,
  publicChallengeLifecycle,
  publicChallengeStatuses,
  type PublicChallengeLifecycle
} from "@/lib/challenges";
import type { ChallengeCategoryValue, OrganizationTypeValue } from "@/lib/db-types";

export const metadata: Metadata = {
  title: "Challenge directory | SolveSprint",
  description: "Explore verified SolveSprint briefs from companies, nonprofits, and schools."
};

const lifecycles: PublicChallengeLifecycle[] = [
  "opens-soon",
  "registration-open",
  "building",
  "submission-closed",
  "under-review",
  "completed",
  "closed"
];

export default async function ChallengesPage({
  searchParams
}: {
  searchParams: {
    q?: string;
    category?: string;
    orgType?: string;
    lifecycle?: string;
    sort?: string;
  };
}) {
  const q = searchParams.q?.trim() || "";
  const category = categoryOptions.some((item) => item.value === searchParams.category)
    ? (searchParams.category as ChallengeCategoryValue)
    : undefined;
  const orgType = organizationTypeOptions.some((item) => item.value === searchParams.orgType)
    ? (searchParams.orgType as OrganizationTypeValue)
    : undefined;
  const lifecycle = lifecycles.includes(searchParams.lifecycle as PublicChallengeLifecycle)
    ? (searchParams.lifecycle as PublicChallengeLifecycle)
    : undefined;

  let challenges = await getChallengeCards({
    where: {
      status: { in: publicChallengeStatuses },
      ...(category ? { category } : {}),
      ...(orgType ? { organization: { organizationType: orgType } } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q } },
              { shortSummary: { contains: q } },
              { organization: { organizationName: { contains: q } } }
            ]
          }
        : {})
    },
    orderBy:
      searchParams.sort === "deadline"
        ? { registrationCloseAt: "asc" }
        : { createdAt: "desc" }
  });

  const withLifecycle = challenges.map((challenge) => ({
    challenge,
    lifecycle: publicChallengeLifecycle(challenge)
  }));
  const filtered = lifecycle
    ? withLifecycle.filter((item) => item.lifecycle === lifecycle)
    : withLifecycle;

  if (searchParams.sort === "teams") {
    filtered.sort((a, b) => b.challenge.teamCount - a.challenge.teamCount);
  }

  const hasFilters = Boolean(q || category || orgType || lifecycle);

  return (
    <main className="challenge-directory-page">
      <ChallengeDirectoryHero />
      <section className="challenge-directory-results" aria-labelledby="challenge-results-heading">
        <div className="challenge-directory-shell">
          <h2 id="challenge-results-heading" className="sr-only">Available challenges</h2>
          <ChallengeToolbar resultCount={filtered.length} initialQuery={q} />
          {filtered.length ? (
            <div className="challenge-results-grid">
              {filtered.map(({ challenge, lifecycle: itemLifecycle }, index) => (
                <ChallengeCard key={challenge.id} challenge={challenge} lifecycle={itemLifecycle} index={index} />
              ))}
            </div>
          ) : (
            <div className="challenge-directory-empty">
              <p>{hasFilters ? "No challenges match these filters." : "No public challenges are available yet."}</p>
              <span>
                {hasFilters
                  ? "Try a broader search or return to the complete directory."
                  : "Reviewed challenges will appear here when they are ready for student teams."}
              </span>
              {hasFilters ? <a href="/challenges">Clear filters</a> : null}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
