import { notFound } from "next/navigation";
import { ChallengeForm } from "@/components/forms/challenge-form";
import { EmptyState, PageHeader, ButtonLink } from "@/components/ui";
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
    <section className="bg-mist py-12 sm:py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-orange/20 bg-gradient-to-br from-white via-cream to-peach/50 p-6 shadow-card sm:p-8">
          <PageHeader eyebrow="Edit Challenge" title={challenge.title} body="Edits are submitted back to admin review." />
        </div>
        <div className="mt-8">
          {canEdit ? (
            <ChallengeForm challenge={challenge} />
          ) : (
            <EmptyState
              title="This challenge cannot be edited right now."
              body="Only draft, rejected, or requested-edit challenges can be changed by organizations."
              actions={<ButtonLink href={`/org/challenges/${challenge.id}`} variant="secondary">View challenge</ButtonLink>}
            />
          )}
        </div>
      </div>
    </section>
  );
}
