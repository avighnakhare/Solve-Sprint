import { Filter, Search, Sparkles } from "lucide-react";
import { ChallengeCard } from "@/components/challenge-card";
import { ButtonLink, EmptyState, PageHeader } from "@/components/ui";
import { categoryOptions, challengeStatusOptions, organizationTypeOptions } from "@/lib/constants";
import { getChallengeCards, publicChallengeStatuses } from "@/lib/challenges";
import type { ChallengeCategoryValue, ChallengeStatusValue, OrganizationTypeValue } from "@/lib/db-types";

export default async function ChallengesPage({
  searchParams
}: {
  searchParams: { q?: string; category?: string; orgType?: string; status?: string; sort?: string };
}) {
  const q = searchParams.q?.trim();
  const category = categoryOptions.some((item) => item.value === searchParams.category)
    ? (searchParams.category as ChallengeCategoryValue)
    : undefined;
  const orgType = organizationTypeOptions.some((item) => item.value === searchParams.orgType)
    ? (searchParams.orgType as OrganizationTypeValue)
    : undefined;
  const status = challengeStatusOptions.some((item) => item.value === searchParams.status)
    ? (searchParams.status as ChallengeStatusValue)
    : undefined;

  let challenges = await getChallengeCards({
    where: {
      status: status ? status : { in: publicChallengeStatuses },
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

  if (searchParams.sort === "teams") {
    challenges = challenges.sort((a, b) => b.teamCount - a.teamCount);
  }
  if (searchParams.sort === "participants") {
    challenges = challenges.sort((a, b) => b.participantCount - a.participantCount);
  }

  return (
    <section className="bg-mist py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-orange/20 bg-gradient-to-br from-white via-cream to-sky/45 p-6 shadow-card sm:p-8">
          <PageHeader
            eyebrow="Challenge Directory"
            title="A modern opportunity board for student teams."
            body="Only reviewed, public challenges are listed. Counts come from registered teams and accepted team members."
          />
        </div>
        <form className="mt-8 grid gap-3 rounded-[1.5rem] border border-slate-200 bg-white p-4 shadow-card lg:grid-cols-[1.5fr_1fr_1fr_1fr_1fr_auto]">
          <label className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input name="q" defaultValue={q || ""} placeholder="Search challenges" className="field-focus w-full rounded-2xl border border-slate-200 py-3 pl-10 pr-4 text-sm" />
          </label>
          <select name="category" defaultValue={category || ""} className="field-focus rounded-2xl border border-slate-200 px-4 py-3 text-sm">
            <option value="">All categories</option>
            {categoryOptions.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
          <select name="orgType" defaultValue={orgType || ""} className="field-focus rounded-2xl border border-slate-200 px-4 py-3 text-sm">
            <option value="">All organizations</option>
            {organizationTypeOptions.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
          <select name="status" defaultValue={status || ""} className="field-focus rounded-2xl border border-slate-200 px-4 py-3 text-sm">
            <option value="">All public statuses</option>
            {challengeStatusOptions.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
          <select name="sort" defaultValue={searchParams.sort || "newest"} className="field-focus rounded-2xl border border-slate-200 px-4 py-3 text-sm">
            <option value="newest">Newest</option>
            <option value="deadline">Deadline soon</option>
            <option value="teams">Most teams</option>
            <option value="participants">Most participants</option>
          </select>
          <button className="inline-flex items-center justify-center gap-2 rounded-full bg-midnight px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-ink focus:outline-none focus:ring-4 focus:ring-midnight/15">
            <Filter className="h-4 w-4" />
            Apply
          </button>
        </form>
        <div className="mt-8">
          {challenges.length ? (
            <div className="grid gap-6 lg:grid-cols-3">
              {challenges.map((challenge) => <ChallengeCard key={challenge.id} challenge={challenge} />)}
            </div>
          ) : (
            <EmptyState
              title="No active challenges yet."
              body="Approved company and college challenges will appear here once registration opens."
              actions={
                <>
                  <ButtonLink href="/student/signup" variant="secondary">Join as a Student</ButtonLink>
                  <ButtonLink href="/organization/signup" variant="warm">Post a Challenge</ButtonLink>
                </>
              }
              icon={<Sparkles className="h-6 w-6" />}
            />
          )}
        </div>
      </div>
    </section>
  );
}
