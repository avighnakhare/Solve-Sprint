import { LegalPage, LegalSection } from "@/components/legal-page";

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms of use"
      intro="These terms describe the current product relationship between SolveSprint, participating students, and challenge-hosting organizations."
    >
      <LegalSection title="Accounts">
        <p>Users must provide accurate account information, protect their credentials, and use only the role and organization access assigned to them. Access may be restricted when platform rules or safety requirements are violated.</p>
      </LegalSection>
      <LegalSection title="Challenges and participation">
        <p>Organizations are responsible for submitting accurate, age-appropriate challenge briefs. Platform approval permits publication but does not guarantee participation, a particular outcome, or suitability for every student.</p>
        <p>Students are responsible for meeting the challenge’s eligibility, team, deadline, and submission requirements.</p>
      </LegalSection>
      <LegalSection title="Submitted work">
        <p>Students retain ownership of their work unless a separate, clearly disclosed written agreement applies. SolveSprint and challenge hosts need only the permissions required to operate evaluation and permitted recognition displays.</p>
      </LegalSection>
      <LegalSection title="Recognition">
        <p>Awards and leaderboard records must be based on recorded challenge results. Recognition may be corrected or removed if it was entered in error, obtained through misconduct, or cannot be verified.</p>
      </LegalSection>
      <LegalSection title="Launch review">
        <p>Final terms covering jurisdiction, disputes, liability, prizes, taxes, consent, intellectual property, and service-provider disclosures require qualified legal review before production use with minors.</p>
      </LegalSection>
    </LegalPage>
  );
}
