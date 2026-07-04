import { notFound } from "next/navigation";
import { ButtonLink, Card, EmptyState, PageHeader } from "@/components/ui";
import { SubmissionForm } from "@/components/forms/submission-form";
import { db } from "@/lib/prisma";
import { requireStudent } from "@/lib/auth";

export default async function SubmitChallengePage({ params }: { params: { slug: string } }) {
  const { student } = await requireStudent();
  const challenge = await db.challenge.findUnique({ where: { slug: params.slug } });
  if (!challenge) notFound();

  const membership = await db.teamMember.findFirst({
    where: {
      studentId: student.id,
      status: "ACCEPTED",
      team: { challengeId: challenge.id, status: "REGISTERED" }
    },
    include: {
      team: {
        include: {
          submission: true
        }
      }
    }
  });

  return (
    <section className="bg-mist py-12 sm:py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-orange/20 bg-gradient-to-br from-white via-cream to-sky/40 p-6 shadow-card sm:p-8">
          <PageHeader
            eyebrow="Submission"
            title={challenge.title}
            body="Accepted team members can submit or update one solution link before the deadline."
          />
        </div>
        <div className="mt-8">
          {!membership ? (
            <EmptyState
              title="Only accepted team members can submit."
              body="Pending invitees and users who are not on a registered team cannot submit a solution."
              actions={<ButtonLink href={`/challenges/${challenge.slug}`} variant="secondary">View challenge</ButtonLink>}
            />
          ) : challenge.submissionDeadline < new Date() ? (
            <EmptyState
              title="The submission deadline has passed."
              body="Submissions can be updated only before the deadline."
              actions={<ButtonLink href="/student/my-challenges" variant="secondary">My Challenges</ButtonLink>}
            />
          ) : (
            <Card className="self-start">
              <SubmissionForm slug={challenge.slug} submission={membership.team.submission} />
            </Card>
          )}
        </div>
      </div>
    </section>
  );
}
