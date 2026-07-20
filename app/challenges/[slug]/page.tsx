import { notFound } from "next/navigation";
import { ButtonLink, Notice } from "@/components/ui";
import { db } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  getChallengeCounts,
  isRegistrationOpen,
  publicChallengeLifecycle,
  publicChallengeLifecycleLabel,
  publicChallengeStatuses,
  userTeamForChallenge
} from "@/lib/challenges";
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
      const parsed = JSON.parse(challenge.rubricJson);
      return Array.isArray(parsed) ? (parsed as { label: string; points: number }[]) : [];
    } catch {
      return [];
    }
  })();
  const existingTeam =
    user?.studentProfile ? await userTeamForChallenge(challenge.id, user.studentProfile.id, user.email) : null;
  const registrationOpen = isRegistrationOpen(challenge);
  const lifecycle = publicChallengeLifecycle(challenge);

  let action = null;
  if (!user) {
    action = <ButtonLink href={`/login?next=/challenges/${challenge.slug}`}>Log in to register</ButtonLink>;
  } else if (user.organizationProfile && user.effectiveRole !== Role.ADMIN) {
    action = <Notice tone="info">Organization accounts cannot join student teams.</Notice>;
  } else if (existingTeam) {
    action = <ButtonLink href="/student/my-challenges">Open my team workspace</ButtonLink>;
  } else if (challenge.status === "COMPLETED") {
    action = <ButtonLink href="/leaderboard">View recognition</ButtonLink>;
  } else if (registrationOpen && user.studentProfile) {
    action = <ButtonLink href={`/challenges/${challenge.slug}/register`}>Create a team</ButtonLink>;
  } else {
    action = <Notice tone="info">Registration is closed.</Notice>;
  }

  return (
    <article className="public-brief">
      <header className="public-brief__header">
        <span className="public-brief__watermark" aria-hidden="true">BRIEF</span>
        <div className="public-brief__shell public-brief__header-grid">
          <div>
            <p><span className="public-brief__status-dot" />{labelFor(challenge.category)} · {publicChallengeLifecycleLabel(lifecycle)}</p>
            <h1>{challenge.title}</h1>
            <span>{challenge.shortSummary}</span>
          </div>
          <dl>
            <div><dt>Host</dt><dd>{challenge.organization.organizationName}</dd></div>
            <div><dt>Organization</dt><dd>{labelFor(challenge.organization.organizationType)}</dd></div>
            <div><dt>Team size</dt><dd>{challenge.minTeamSize}–{challenge.maxTeamSize} students</dd></div>
            <div><dt>Registered</dt><dd>{counts.teams} teams · {counts.participants} accepted members</dd></div>
          </dl>
        </div>
      </header>

      <div className="public-brief__shell public-brief__layout">
        <main className="public-brief__content">
          <section>
            <p className="public-brief__section-label">The brief</p>
            <h2>Problem statement</h2>
            <p>{challenge.problemStatement}</p>
          </section>
          <section>
            <h2>Context</h2>
            <p>{challenge.background}</p>
          </section>
          <section>
            <h2>What the host needs</h2>
            <p>{challenge.goal}</p>
          </section>
          <section>
            <h2>Required deliverables</h2>
            {deliverables.length ? (
              <ol className="public-brief__deliverables">
                {deliverables.map((item, index) => (
                  <li key={item}><span>{String(index + 1).padStart(2, "0")}</span>{item}</li>
                ))}
              </ol>
            ) : <p>Deliverable details have not been provided.</p>}
          </section>
          {challenge.eligibilityNotes ? (
            <section>
              <h2>Eligibility</h2>
              <p>{challenge.eligibilityNotes}</p>
            </section>
          ) : null}
          <section>
            <h2>Evaluation</h2>
            {rubric.length ? (
              <table className="public-brief__rubric">
                <thead><tr><th>Criterion</th><th>Weight</th></tr></thead>
                <tbody>
                  {rubric.map((item) => (
                    <tr key={item.label}><td>{item.label}</td><td>{item.points} points</td></tr>
                  ))}
                </tbody>
              </table>
            ) : <p>The evaluation rubric is not available.</p>}
          </section>
        </main>

        <aside className="public-brief__aside">
          <section>
            <p>Participation</p>
            <h2>{registrationOpen ? "Registration is open." : publicChallengeLifecycleLabel(lifecycle)}</h2>
            <div className="public-brief__action">{action}</div>
          </section>
          <section>
            <p>Timeline</p>
            <dl>
              <div><dt>Registration opens</dt><dd>{formatDateTime(challenge.registrationOpenAt)}</dd></div>
              <div><dt>Registration closes</dt><dd>{formatDateTime(challenge.registrationCloseAt)}</dd></div>
              <div><dt>Submission deadline</dt><dd>{formatDateTime(challenge.submissionDeadline)}</dd></div>
              <div><dt>Judging begins</dt><dd>{formatDateTime(challenge.judgingStartsAt)}</dd></div>
              <div><dt>Recognition announced</dt><dd>{formatDateTime(challenge.winnerAnnouncementAt)}</dd></div>
            </dl>
          </section>
          <section>
            <p>Recognition</p>
            <span>{challenge.prizeDescription || "Recognition details will be confirmed by the host."}</span>
            {challenge.recognitionDescription ? <span>{challenge.recognitionDescription}</span> : null}
          </section>
        </aside>
      </div>
    </article>
  );
}
