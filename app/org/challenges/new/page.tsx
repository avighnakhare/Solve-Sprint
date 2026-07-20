import { DashboardShell } from "@/components/dashboard-shell";
import { ChallengeForm } from "@/components/forms/challenge-form";
import { ButtonLink } from "@/components/ui";
import { requireOrganization } from "@/lib/auth";

export default async function NewChallengePage() {
  await requireOrganization();
  return (
    <DashboardShell
      audience="organization"
      title="Create a challenge"
      body="Define a focused problem, participation rules, deliverables, dates, evaluation criteria, and recognition before platform review."
      actions={<ButtonLink href="/org/dashboard" variant="secondary">Back to overview</ButtonLink>}
    >
      <div className="workspace-form"><ChallengeForm /></div>
    </DashboardShell>
  );
}
