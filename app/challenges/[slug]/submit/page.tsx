import { notFound } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { ButtonLink, Card, EmptyState } from "@/components/ui";
import { SubmissionForm } from "@/components/forms/submission-form";
import { db } from "@/lib/prisma";
import { requireStudent } from "@/lib/auth";
import { formatDateTime } from "@/lib/utils";
import { TeamRole } from "@/lib/db-types";

export default async function SubmitChallengePage({ params }: { params: { slug: string } }) {
  const { student } = await requireStudent();
  const challenge = await db.challenge.findUnique({ where: { slug: params.slug } });
  if (!challenge) notFound();

  const membership = await db.teamMember.findFirst({
    where: {
      studentId: student.id,
      status: "ACCEPTED",
      role: TeamRole.LEAD,
      team: { challengeId: challenge.id, status: "REGISTERED" }
    },
    include: { team: { include: { submission: true } } }
  });

  return (
    <DashboardShell
      audience="student"
      title={membership?.team.submission ? `Update ${membership.team.submission.title}` : `Prepare a submission for ${challenge.title}`}
      body={`One submission is stored for the team. Updates remain available until ${formatDateTime(challenge.submissionDeadline)}.`}
      actions={<ButtonLink href="/student/my-challenges" variant="secondary">Back to my challenges</ButtonLink>}
    >
      <div className="workspace-form">
        {!membership ? (
          <EmptyState
            title="Only the team lead can submit."
            body="Accepted members can collaborate on the work, while the registered team lead owns the final submission record."
            actions={<ButtonLink href={`/challenges/${challenge.slug}`} variant="secondary">View challenge</ButtonLink>}
          />
        ) : challenge.submissionDeadline < new Date() ? (
          <EmptyState
            title="The submission deadline has passed."
            body="The stored submission is now locked from this editing workflow."
            actions={<ButtonLink href="/student/my-challenges" variant="secondary">My challenges</ButtonLink>}
          />
        ) : (
          <Card><SubmissionForm slug={challenge.slug} submission={membership.team.submission} /></Card>
        )}
      </div>
    </DashboardShell>
  );
}
