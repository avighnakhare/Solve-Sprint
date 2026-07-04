import { Card, PageHeader } from "@/components/ui";

export default function TermsPage() {
  return (
    <section className="bg-mist py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-orange/20 bg-gradient-to-br from-white via-cream to-peach/50 p-6 shadow-card sm:p-8">
          <PageHeader title="Terms" body="Basic MVP terms for local testing." />
        </div>
        <Card className="mt-8 space-y-4 text-sm leading-7 text-slate-700">
          <p>SolveSprint is provided as an MVP for challenge posting, team formation, submissions, review, and recognition.</p>
          <p>Users are responsible for accurate account information and respectful participation.</p>
          <p>Organizations are responsible for submitting safe, age-appropriate challenges that can reasonably be completed as student competitions.</p>
          <p>SolveSprint may remove unsafe content, reject challenges, or suspend accounts that violate the rules.</p>
          <p>Students own their submissions unless a separate written agreement says otherwise.</p>
        </Card>
      </div>
    </section>
  );
}
