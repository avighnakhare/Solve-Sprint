import { ArrowRight, Building2, CheckCircle2, ClipboardCheck, FileCheck2, Lightbulb, Send, Sparkles, Trophy, UsersRound } from "lucide-react";
import { ChallengeCard } from "@/components/challenge-card";
import { Badge, ButtonLink, EmptyState, FeatureCard, GradientPanel, GlassCard, SectionHeader } from "@/components/ui";
import { publicChallengeStatuses, getChallengeCards } from "@/lib/challenges";

const sprintCards = [
  { label: "Challenge Sprint", tone: "bg-peach" },
  { label: "Team Submission", tone: "bg-sky" },
  { label: "Portfolio Proof", tone: "bg-mint" },
  { label: "Judged with Rubric", tone: "bg-lavender" }
];

const challengeTypes = [
  ["Business", "bg-peach"],
  ["Marketing", "bg-pink"],
  ["Product Design", "bg-sky"],
  ["AI", "bg-lavender"],
  ["Sustainability", "bg-mint"],
  ["College Outreach", "bg-orange"],
  ["Social Impact", "bg-green"]
];

export default async function HomePage() {
  const challenges = await getChallengeCards({
    where: { status: { in: publicChallengeStatuses } },
    orderBy: { createdAt: "desc" }
  });
  const preview = challenges.slice(0, 3);

  return (
    <>
      <section className="overflow-hidden bg-gradient-to-br from-cream via-white to-sky/45">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-[1.02fr_0.98fr] lg:px-8">
          <div className="flex flex-col justify-center">
            <Badge tone="orange" className="w-fit">High-school innovation league</Badge>
            <h1 className="mt-6 max-w-3xl text-4xl font-semibold tracking-tight text-ink sm:text-6xl">
              Real-world challenges for high-school teams.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-muted">
              SolveSprint helps students form teams, solve scoped challenges from companies and colleges, and turn
              their work into portfolio proof.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/challenges" className="w-full sm:w-auto">
                Browse Challenges
                <ArrowRight className="h-4 w-4" />
              </ButtonLink>
              <ButtonLink href="/student/signup" variant="secondary" className="w-full sm:w-auto">
                Join as Student
              </ButtonLink>
              <ButtonLink href="/organization/signup" variant="warm" className="w-full sm:w-auto">
                Post a Challenge
              </ButtonLink>
            </div>
          </div>

          <div className="relative min-h-[420px]">
            <div className="soft-grid absolute inset-0 rounded-[2rem] border border-orange/20 bg-white/45" />
            <GlassCard className="relative mx-auto max-w-md">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.16em] text-teal">Sprint flow</p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink">From prompt to proof</h2>
                </div>
                <Badge tone="navy">MVP</Badge>
              </div>
              <div className="mt-7 grid gap-3">
                {sprintCards.map((item, index) => (
                  <div key={item.label} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <span className={`flex h-10 w-10 items-center justify-center rounded-2xl ${item.tone} text-sm font-semibold text-ink`}>
                      {index + 1}
                    </span>
                    <span className="font-semibold text-ink">{item.label}</span>
                  </div>
                ))}
              </div>
            </GlassCard>
            <div className="relative mx-auto mt-4 max-w-md">
              <div className="rounded-[1.5rem] border border-green/50 bg-mint p-4 shadow-card">
                <p className="text-sm font-semibold text-emerald-950">Student-founder energy</p>
                <p className="mt-1 text-xs leading-5 text-emerald-900">Teams, scoped prompts, submissions, and recognition in one flow.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="How it works"
            title="A simple sprint model for real student work."
            body="Every workflow is built around the existing product model: reviewed challenges, teams, submissions, rubrics, and awards."
          />
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            <FeatureCard title="Organizations post" body="Hosts create scoped prompts and submit them for review." icon={<Building2 className="h-5 w-5" />} tone="orange" />
            <FeatureCard title="Students team up" body="Students register teams and invite teammates by email." icon={<UsersRound className="h-5 w-5" />} tone="blue" />
            <FeatureCard title="Teams submit" body="Accepted team members submit a solution link before deadline." icon={<Send className="h-5 w-5" />} tone="green" />
            <FeatureCard title="Judges review" body="Admins add real awards and results for the leaderboard." icon={<ClipboardCheck className="h-5 w-5" />} tone="lavender" />
          </div>
        </div>
      </section>

      <section className="bg-mist py-16">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <FeatureCard title="Built for students" icon={<UsersRound className="h-5 w-5" />} tone="navy">
            <ul className="space-y-3 text-sm leading-6 text-slate-200">
              {["Build real project proof", "Compete with a team", "Earn recognition"].map((item) => (
                <li key={item} className="flex gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 text-green" />
                  {item}
                </li>
              ))}
            </ul>
          </FeatureCard>
          <FeatureCard title="Built for hosts" icon={<Lightbulb className="h-5 w-5" />} tone="orange">
            <ul className="space-y-3 text-sm leading-6 text-orange-950">
              {["Post structured challenges", "Get youth insight", "Support student innovation"].map((item) => (
                <li key={item} className="flex gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 text-teal" />
                  {item}
                </li>
              ))}
            </ul>
          </FeatureCard>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Challenge types"
            title="Focused prompts across creative and practical domains."
            body="Categories stay structured so students can scan opportunities quickly."
          />
          <div className="mt-8 flex flex-wrap gap-3">
            {challengeTypes.map(([label, color]) => (
              <span key={label} className={`rounded-full border border-slate-200 ${color} px-5 py-3 text-sm font-semibold text-ink shadow-sm`}>
                {label}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-mist py-16">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:px-8">
          <div>
            <SectionHeader
              eyebrow="Product preview"
              title="A challenge brief that feels organized from the first scan."
              body="This preview is a concept layout sample only. Live challenge cards below use real database records."
            />
          </div>
          <CardPreview />
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Live directory"
            title="Active challenges preview"
            body="Only approved public challenges appear here."
            actions={<ButtonLink href="/challenges" variant="secondary">View directory</ButtonLink>}
          />
          <div className="mt-8">
            {preview.length ? (
              <div className="grid gap-6 lg:grid-cols-3">
                {preview.map((challenge) => (
                  <ChallengeCard key={challenge.id} challenge={challenge} />
                ))}
              </div>
            ) : (
              <EmptyState
                title="No active challenges yet."
                body="Approved company and college challenges will appear here once registration opens."
                actions={
                  <>
                    <ButtonLink href="/student/signup" variant="secondary">Join as Student</ButtonLink>
                    <ButtonLink href="/organization/signup" variant="warm">Post a Challenge</ButtonLink>
                  </>
                }
                icon={<Sparkles className="h-6 w-6" />}
              />
            )}
          </div>
        </div>
      </section>

      <section className="bg-mist py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <GradientPanel className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <Trophy className="h-8 w-8 text-midnight" />
              <h2 className="mt-4 text-3xl font-semibold tracking-tight text-ink">Ready to help launch the first sprint?</h2>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/student/signup" variant="secondary" className="w-full sm:w-auto">Join as Student</ButtonLink>
              <ButtonLink href="/organization/signup" className="w-full sm:w-auto">Post a Challenge</ButtonLink>
            </div>
          </GradientPanel>
        </div>
      </section>
    </>
  );
}

function CardPreview() {
  return (
    <div className="rounded-[2rem] border border-orange/20 bg-white p-5 shadow-premium">
      <div className="rounded-[1.5rem] bg-gradient-to-br from-cream via-white to-sky/50 p-5">
        <Badge tone="orange">Concept UI Preview</Badge>
        <h3 className="mt-5 text-2xl font-semibold tracking-tight text-ink">Challenge brief workspace</h3>
        <p className="mt-2 text-sm leading-6 text-muted">A structured view for goals, deliverables, timeline, and rubric.</p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {[
            ["Problem", "Clear prompt and context"],
            ["Team", "Registration and invite flow"],
            ["Submit", "One solution link per team"],
            ["Review", "Rubric-based recognition"]
          ].map(([label, body], index) => (
            <div key={label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-lavender text-sm font-semibold text-violet-900">{index + 1}</span>
                <p className="font-semibold text-ink">{label}</p>
              </div>
              <p className="mt-3 text-sm text-muted">{body}</p>
            </div>
          ))}
        </div>
        <div className="mt-5 rounded-2xl border border-slate-200 bg-midnight p-4 text-white">
          <div className="flex items-center gap-3">
            <FileCheck2 className="h-5 w-5 text-green" />
            <p className="text-sm font-semibold">Portfolio proof</p>
          </div>
          <p className="mt-2 text-sm leading-6 text-slate-200">A finished sprint becomes a clear artifact students can explain.</p>
        </div>
      </div>
    </div>
  );
}
