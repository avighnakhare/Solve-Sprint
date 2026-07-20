import { LegalPage, LegalSection } from "@/components/legal-page";

export default function RulesPage() {
  return (
    <LegalPage
      eyebrow="Participation"
      title="League rules"
      intro="The operating standards students, team leaders, organizations, and reviewers must follow when participating in SolveSprint."
    >
      <LegalSection title="Student work">
        <ul>
          <li>Submit original work and accurately credit outside sources, tools, collaborators, and reused material.</li>
          <li>Do not include private personal information, credentials, confidential records, or content you do not have permission to share.</li>
          <li>Follow the eligibility, team-size, deliverable, deadline, and permitted-tool requirements stated in each challenge brief.</li>
        </ul>
      </LegalSection>
      <LegalSection title="Teams">
        <ul>
          <li>Invite teammates only with permission and use the email address they expect to use for SolveSprint.</li>
          <li>An invitation does not make someone a team member until it is accepted.</li>
          <li>Team leaders are responsible for checking membership readiness and the stored team submission before the deadline.</li>
        </ul>
      </LegalSection>
      <LegalSection title="Organization briefs">
        <ul>
          <li>Challenges must be safe, age-appropriate, scoped, and realistically completable by students.</li>
          <li>Organizations may not use challenges to obtain unpaid production labor from minors.</li>
          <li>Briefs may not require dangerous, illegal, medical, financial, adult, or privacy-invasive activity.</li>
          <li>Organizations must provide clear deliverables, dates, eligibility, evaluation criteria, and recognition terms.</li>
        </ul>
      </LegalSection>
      <LegalSection title="Recognition and conduct">
        <p>Recognition must come from recorded challenge awards and submitted work. Harassment, fraud, plagiarism, manipulation of participation, or unsafe conduct may lead to removal of content or access.</p>
      </LegalSection>
    </LegalPage>
  );
}
