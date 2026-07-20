import { LegalPage, LegalSection } from "@/components/legal-page";

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy"
      intro="A plain-language description of the information SolveSprint currently uses to operate accounts, teams, challenge participation, submissions, and recognition."
    >
      <LegalSection title="Information used by the platform">
        <p>SolveSprint stores account credentials, profile information, organization records, challenge briefs, team membership, invitation status, submissions, awards, and operational audit events required by the product.</p>
        <p>Student email addresses are used for authentication and team invitations. They are not displayed in public challenge or recognition pages.</p>
      </LegalSection>
      <LegalSection title="Student privacy">
        <p>Student profiles are private by default. Operational profile fields such as school, grade, and location are not published by the current application.</p>
        <p>SolveSprint should collect only information necessary for eligibility, account operation, team formation, and safety. Public portfolio functionality is not currently implemented.</p>
      </LegalSection>
      <LegalSection title="Organizations and teams">
        <p>Organization representatives can view team and submission records only for challenges owned by their organization. Public visitors can view only challenges that satisfy the platform’s public visibility rules.</p>
      </LegalSection>
      <LegalSection title="Service providers and retention">
        <p>The application may rely on hosting, database, and transactional email providers. Final provider disclosures, retention periods, deletion procedures, and jurisdiction-specific rights require qualified review before launch.</p>
      </LegalSection>
      <LegalSection title="Questions and requests">
        <p>A staffed privacy contact and verified process for access, correction, export, and deletion requests must be established before real student onboarding.</p>
      </LegalSection>
    </LegalPage>
  );
}
