import { ArrowRight, Send, Sparkles } from "lucide-react";
import { Badge, ButtonLink, Card, EmptyState, Notice, StatCard } from "@/components/ui";
import { DashboardShell } from "@/components/dashboard-shell";
import { ChallengeStatusBadge } from "@/components/status-badges";
import { requireStudent } from "@/lib/auth";
import { db } from "@/lib/prisma";
import { formatDate, normalizeEmail } from "@/lib/utils";
import { labelFor } from "@/lib/constants";

function TeamCard({ membership }: { membership: Awaited<ReturnType<typeof loadMemberships>>[number] }) {
  const acceptedCount = membership.team.members.filter((member) => member.status === "ACCEPTED").length;
  const submitted = Boolean(membership.team.submission);
  return (
    <Card className="transition duration-200 hover:-translate-y-0.5 hover:shadow-lift">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap gap-2">
            <ChallengeStatusBadge status={membership.team.challenge.status} />
            <Badge tone={membership.status === "ACCEPTED" ? "green" : "orange"}>{labelFor(membership.status)}</Badge>
          </div>
          <h2 className="mt-4 text-xl font-semibold text-ink">{membership.team.challenge.title}</h2>
          <p className="mt-1 text-sm text-muted">{membership.team.teamName} - {membership.role === "LEAD" ? "Team Lead" : "Member"}</p>
          <div className="mt-4 grid gap-2 text-sm text-slate-700 sm:grid-cols-3">
            <p className="rounded-2xl bg-mint/60 px-3 py-2">Accepted teammates: {acceptedCount}</p>
            <p className="rounded-2xl bg-sky/50 px-3 py-2">Deadline: {formatDate(membership.team.challenge.submissionDeadline)}</p>
            <p className="rounded-2xl bg-lavender/55 px-3 py-2">Submission: {submitted ? "Submitted" : "Not submitted"}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <ButtonLink href={`/challenges/${membership.team.challenge.slug}`} variant="secondary" className="px-4 py-2">
            View Challenge
            <ArrowRight className="h-4 w-4" />
          </ButtonLink>
          {membership.status === "ACCEPTED" && membership.team.challenge.submissionDeadline >= new Date() ? (
            <ButtonLink href={`/challenges/${membership.team.challenge.slug}/submit`} className="px-4 py-2">
              <Send className="h-4 w-4" />
              Submit Solution
            </ButtonLink>
          ) : null}
        </div>
      </div>
    </Card>
  );
}

async function loadMemberships(studentId: string, email: string) {
  return db.teamMember.findMany({
    where: {
      OR: [{ studentId }, { invitedEmail: normalizeEmail(email) }]
    },
    orderBy: { createdAt: "desc" },
    include: {
      team: {
        include: {
          challenge: true,
          submission: true,
          members: true
        }
      }
    }
  });
}

export default async function StudentMyChallengesPage({
  searchParams
}: {
  searchParams: { welcome?: string; inviteLogged?: string; teamCreated?: string; joined?: string; submitted?: string; inviteError?: string };
}) {
  const { user, student } = await requireStudent();
  const memberships = await loadMemberships(student.id, user.email);
  const pending = memberships.filter((membership) => membership.status === "PENDING");
  const submitted = memberships.filter((membership) => membership.status === "ACCEPTED" && membership.team.submission);
  const completed = memberships.filter((membership) => membership.team.challenge.status === "COMPLETED");
  const active = memberships.filter(
    (membership) =>
      membership.status === "ACCEPTED" &&
      !membership.team.submission &&
      membership.team.challenge.status !== "COMPLETED"
  );

  const sections = [
    { title: "My active challenges", items: active, empty: "No active challenge work yet." },
    { title: "Pending invites", items: pending, empty: "No pending invites right now." },
    { title: "Submitted work", items: submitted, empty: "Submitted work will appear here." },
    { title: "Completed challenges", items: completed, empty: "Completed challenges will appear here." }
  ];

  return (
    <DashboardShell title="My Challenges" body="Track active registrations, pending invites, submissions, and completed challenges.">
      <div className="space-y-4">
        {searchParams.welcome ? <Notice>Student account created.</Notice> : null}
        {searchParams.teamCreated ? <Notice>Team created.</Notice> : null}
        {searchParams.joined ? <Notice>You joined the team.</Notice> : null}
        {searchParams.submitted ? <Notice>Submission saved.</Notice> : null}
        {searchParams.inviteLogged ? (
          <Notice tone="info">Invite created. Email delivery is not configured locally, so the invite link was logged in the terminal.</Notice>
        ) : null}
        {searchParams.inviteError ? <Notice tone="error">Team created, but at least one invite email could not be sent.</Notice> : null}
      </div>
      <Card className="mt-6 bg-gradient-to-br from-white via-cream to-mint/50">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Badge tone="green">Student workspace</Badge>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-ink">Welcome, {student.firstName}.</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">Your teams, pending invites, and solution submissions stay organized here.</p>
          </div>
          <ButtonLink href="/challenges" variant="warm">Browse Challenges</ButtonLink>
        </div>
      </Card>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Active challenges" value={active.length} tone="green" />
        <StatCard label="Pending invites" value={pending.length} tone="orange" />
        <StatCard label="Submitted work" value={submitted.length} tone="blue" />
        <StatCard label="Completed" value={completed.length} tone="lavender" />
      </div>
      {!memberships.length ? (
        <div className="mt-6">
          <EmptyState
            title="You have not joined any challenges yet."
            body="Browse approved challenges and create or join a team."
            actions={<ButtonLink href="/challenges">Browse Challenges</ButtonLink>}
            icon={<Sparkles className="h-6 w-6" />}
          />
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="text-xl font-semibold text-ink">{section.title}</h2>
              <div className="mt-4 space-y-4">
                {section.items.length ? (
                  section.items.map((membership) => <TeamCard key={membership.id} membership={membership} />)
                ) : (
                  <p className="rounded-2xl border border-dashed border-orange/40 bg-white p-5 text-sm text-muted">{section.empty}</p>
                )}
              </div>
            </section>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
