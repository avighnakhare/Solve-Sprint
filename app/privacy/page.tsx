import { Card, PageHeader } from "@/components/ui";

export default function PrivacyPage() {
  return (
    <section className="bg-mist py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-orange/20 bg-gradient-to-br from-white via-cream to-sky/40 p-6 shadow-card sm:p-8">
          <PageHeader title="Privacy" body="A plain-language summary for the local MVP." />
        </div>
        <Card className="mt-8 space-y-4 text-sm leading-7 text-slate-700">
          <p>SolveSprint collects account data, student profile fields, organization profile fields, challenge data, team membership, invite records, submissions, and awards needed to run the product.</p>
          <p>Email addresses are used for login, account messages, and team invitation functionality.</p>
          <p>Student emails are not public. Student profiles are private by default.</p>
          <p>Local development stores data in SQLite. Configure production storage and email policies before using this with real students.</p>
        </Card>
      </div>
    </section>
  );
}
