import { Badge, ButtonLink, EmptyState, Notice, StatCard } from "@/components/ui";
import { DashboardShell } from "@/components/dashboard-shell";
import { ChallengeStatusBadge } from "@/components/status-badges";
import { requireStudent } from "@/lib/auth";
import { db } from "@/lib/prisma";
import { formatDate, normalizeEmail } from "@/lib/utils";
import { labelFor } from "@/lib/constants";

function TeamCard({ membership }: { membership: Awaited<ReturnType<typeof loadMemberships>>[number] }) {
  const acceptedCount = membership.team.members.filter((member) => member.status === "ACCEPTED").length;
  const pendingCount = membership.team.members.filter((member) => member.status === "PENDING").length;
  const submitted = Boolean(membership.team.submission);
  return (
    <article className="workspace-row">
      <div>
        <div className="flex flex-wrap gap-2">
          <ChallengeStatusBadge status={membership.team.challenge.status} />
          <Badge tone={membership.status === "ACCEPTED" ? "green" : "orange"}>{labelFor(membership.status)}</Badge>
        </div>
        <h3 className="mt-3">{membership.team.challenge.title}</h3>
        <p>{membership.team.teamName} · {membership.role === "LEAD" ? "Team lead" : "Team member"}</p>
      </div>
      <div className="workspace-row__meta">
        <span>{acceptedCount} accepted · {pendingCount} pending</span>
        <span>Due {formatDate(membership.team.challenge.submissionDeadline)}</span>
        <span>{submitted ? "Submission received" : "Submission not yet received"}</span>
      </div>
      <div className="workspace-row__actions">
          <ButtonLink href={`/challenges/${membership.team.challenge.slug}`} variant="secondary" className="px-4 py-2">
            View brief
          </ButtonLink>
          {membership.status === "ACCEPTED" && membership.team.challenge.submissionDeadline >= new Date() ? (
            <ButtonLink href={`/challenges/${membership.team.challenge.slug}/submit`} className="px-4 py-2">
              {submitted ? "Update submission" : "Prepare submission"}
            </ButtonLink>
          ) : null}
      </div>
    </article>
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
  const nextMembership = [...active].sort(
    (a, b) => a.team.challenge.submissionDeadline.getTime() - b.team.challenge.submissionDeadline.getTime()
  )[0];

  const sections = [
    { title: "My active challenges", items: active, empty: "No active challenge work yet." },
    { title: "Pending invites", items: pending, empty: "No pending invites right now." },
    { title: "Submitted work", items: submitted, empty: "Submitted work will appear here." },
    { title: "Completed challenges", items: completed, empty: "Completed challenges will appear here." }
  ];

  return (
    <DashboardShell audience="student" title="My challenges" body="Track team readiness, deadlines, submissions, and completed work.">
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
      <section className="workspace-next-action">
        <div>
          <p>Next action</p>
          <h2>{nextMembership ? `Prepare ${nextMembership.team.teamName} for submission.` : pending.length ? "Review your pending invitation." : "Find a brief worth building."}</h2>
          <span>
            {nextMembership
              ? `${nextMembership.team.members.filter((member) => member.status === "ACCEPTED").length} teammates are accepted. The submission is due ${formatDate(nextMembership.team.challenge.submissionDeadline)}.`
              : pending.length
                ? "Open the invitation link sent to your invited email to accept or decline."
                : `Welcome, ${student.firstName}. Browse public briefs and create a team when registration is open.`}
          </span>
        </div>
        <ButtonLink
          href={nextMembership ? `/challenges/${nextMembership.team.challenge.slug}/submit` : "/challenges"}
          variant="warm"
        >
          {nextMembership ? "Prepare submission" : "Browse challenges"}
        </ButtonLink>
      </section>
      <div className="workspace-metrics">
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
          />
        </div>
      ) : (
        <div>
          {sections.map((section) => (
            <section key={section.title} className="workspace-section">
              <div className="workspace-section__header">
                <h2>{section.title}</h2>
                <span>{section.items.length} {section.items.length === 1 ? "item" : "items"}</span>
              </div>
              <div>
                {section.items.length ? (
                  section.items.map((membership) => <TeamCard key={membership.id} membership={membership} />)
                ) : (
                  <p className="border-b border-slate-300 py-6 text-sm text-muted">{section.empty}</p>
                )}
              </div>
            </section>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
