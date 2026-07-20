import { notFound } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { ButtonLink, Card, EmptyState } from "@/components/ui";
import { TeamRegistrationForm } from "@/components/forms/team-registration-form";
import { db } from "@/lib/prisma";
import { requireStudent } from "@/lib/auth";
import { isRegistrationOpen, publicChallengeStatuses, userTeamForChallenge } from "@/lib/challenges";

export default async function RegisterChallengePage({ params }: { params: { slug: string } }) {
  const { user, student } = await requireStudent();
  const challenge = await db.challenge.findFirst({
    where: { slug: params.slug, status: { in: publicChallengeStatuses } },
    include: { organization: true }
  });
  if (!challenge) notFound();

  const existingTeam = await userTeamForChallenge(challenge.id, student.id, user.email);

  return (
    <DashboardShell
      audience="student"
      title={`Create a team for ${challenge.title}`}
      body={`Invite teammates by name and email. Accepted members must remain within the ${challenge.minTeamSize}–${challenge.maxTeamSize} student team limit.`}
      actions={<ButtonLink href={`/challenges/${challenge.slug}`} variant="secondary">Back to brief</ButtonLink>}
    >
      <div className="workspace-form">
        {existingTeam ? (
          <EmptyState
            title="You already have a team for this challenge."
            body="A student may be accepted or pending on only one team for each challenge."
            actions={<ButtonLink href="/student/my-challenges">Open my challenges</ButtonLink>}
          />
        ) : !isRegistrationOpen(challenge) ? (
          <EmptyState
            title="Registration is closed."
            body="This challenge is no longer accepting new team registrations."
            actions={<ButtonLink href={`/challenges/${challenge.slug}`} variant="secondary">Back to challenge</ButtonLink>}
          />
        ) : (
          <Card>
            <TeamRegistrationForm
              slug={challenge.slug}
              minTeamSize={challenge.minTeamSize}
              maxTeamSize={challenge.maxTeamSize}
              leadName={`${student.firstName} ${student.lastName}`}
              leadEmail={user.email}
            />
          </Card>
        )}
      </div>
    </DashboardShell>
  );
}
