import { notFound } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { ChallengeForm } from "@/components/forms/challenge-form";
import { EmptyState, ButtonLink } from "@/components/ui";
import { requireOrganization } from "@/lib/auth";
import { db } from "@/lib/prisma";

export default async function EditChallengePage({ params }: { params: { id: string } }) {
  const { organization } = await requireOrganization();
  const challenge = await db.challenge.findFirst({
    where: { id: params.id, organizationId: organization.id }
  });
  if (!challenge) notFound();
  const canEdit = ["DRAFT", "REJECTED", "REQUESTED_EDITS"].includes(challenge.status);

  return (
    <DashboardShell
      audience="organization"
      title={`Edit ${challenge.title}`}
      body="Changes return the brief to platform review. Public and active challenges cannot be edited from this workflow."
      actions={<ButtonLink href={`/org/challenges/${challenge.id}`} variant="secondary">Back to challenge</ButtonLink>}
    >
      {canEdit ? (
        <div className="workspace-form"><ChallengeForm challenge={challenge} /></div>
      ) : (
        <EmptyState
          title="This challenge cannot be edited right now."
          body="Only draft, rejected, or requested-change challenges can be changed by an organization."
          actions={<ButtonLink href={`/org/challenges/${challenge.id}`} variant="secondary">View challenge</ButtonLink>}
        />
      )}
    </DashboardShell>
  );
}
