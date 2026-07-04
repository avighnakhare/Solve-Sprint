import { PageHeader } from "@/components/ui";
import { ChallengeForm } from "@/components/forms/challenge-form";
import { requireOrganization } from "@/lib/auth";

export default async function NewChallengePage() {
  await requireOrganization();
  return (
    <section className="bg-mist py-12 sm:py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-orange/20 bg-gradient-to-br from-white via-cream to-peach/50 p-6 shadow-card sm:p-8">
          <PageHeader
            eyebrow="New Challenge"
            title="Submit a challenge for review."
            body="Keep the prompt student-safe, realistic, and scoped for a competition."
          />
        </div>
        <div className="mt-8">
          <ChallengeForm />
        </div>
      </div>
    </section>
  );
}
