import type { Metadata } from "next";
import { AuthShell, organizationAuthImage } from "@/components/auth/auth-shell";
import { OrganizationSignupForm } from "@/components/forms/organization-signup-form";

export const metadata: Metadata = {
  title: "Organization registration | SolveSprint",
  description: "Create a SolveSprint organization account and prepare a real student challenge."
};

export default function OrganizationSignupPage() {
  return (
    <AuthShell
      image={organizationAuthImage}
      visualLabel="About hosting a SolveSprint challenge"
      visualEyebrow="SolveSprint • Challenge Hosts"
      visualHeadline="Turn a real problem into a student sprint."
      visualSupportingText="Publish a focused brief, review student work, and recognize the teams that move it forward."
      visualMetadata="Companies • Nonprofits • Schools"
      headerPrompt="Already have an account?"
      headerLinkLabel="Log in"
      headerLinkHref="/login"
      pageClassName="organization-auth-page"
    >
      <OrganizationSignupForm />
    </AuthShell>
  );
}
