import { CheckCircle2 } from "lucide-react";
import { Card, PageHeader } from "@/components/ui";

export default function RulesPage() {
  const rules = [
    "Students must submit original work.",
    "Students should not share private personal information.",
    "No unsafe, illegal, harmful, adult, medical, or financial advice challenges.",
    "Organizations cannot use SolveSprint to get unpaid production labor from minors.",
    "Students own their submissions unless a separate written agreement exists.",
    "Winning submissions may be shared with permission and credit.",
    "SolveSprint can remove unsafe challenges or accounts."
  ];

  return (
    <section className="bg-mist py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-orange/20 bg-gradient-to-br from-white via-cream to-mint/40 p-6 shadow-card sm:p-8">
          <PageHeader title="Rules" body="Simple participation rules for the MVP." />
        </div>
        <Card className="mt-8">
          <ul className="space-y-4 text-sm leading-7 text-slate-700">
            {rules.map((rule) => (
              <li key={rule} className="flex gap-3">
                <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-teal" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </section>
  );
}
