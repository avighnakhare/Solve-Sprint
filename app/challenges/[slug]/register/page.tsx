import { notFound } from "next/navigation";
import { ButtonLink, Card, EmptyState, PageHeader } from "@/components/ui";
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
    <section className="bg-mist py-12 sm:py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-orange/20 bg-gradient-to-br from-white via-cream to-mint/40 p-6 shadow-card sm:p-8">
          <PageHeader
            eyebrow="Team registration"
            title={challenge.title}
            body="Create a team and invite teammates by name and email. Invites are pending until accepted."
          />
        </div>
        <div className="mt-8">
          {existingTeam ? (
            <EmptyState
              title="You are already on a team for this challenge."
              body="Students can only be accepted or pending on one team per challenge."
              actions={<ButtonLink href="/student/my-challenges">View My Challenges</ButtonLink>}
            />
          ) : !isRegistrationOpen(challenge) ? (
            <EmptyState
              title="Registration is closed."
              body="This challenge is not accepting new team registrations."
              actions={<ButtonLink href={`/challenges/${challenge.slug}`} variant="secondary">Back to challenge</ButtonLink>}
            />
          ) : (
            <Card className="self-start">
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
      </div>
    </section>
  );
}
