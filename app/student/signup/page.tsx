import { CheckCircle2, UsersRound } from "lucide-react";
import { Card, FeatureCard, PageHeader } from "@/components/ui";
import { StudentSignupForm } from "@/components/forms/student-signup-form";

export default function StudentSignupPage() {
  return (
    <section className="bg-mist py-12 sm:py-16">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
        <div className="space-y-5">
          <PageHeader
            eyebrow="Student Signup"
            title="Create your student account."
            body="Join challenges, form teams, accept invites, and submit portfolio-ready work."
          />
          <FeatureCard title="Your sprint workspace" icon={<UsersRound className="h-5 w-5" />} tone="green">
            <ul className="space-y-3 text-sm leading-6 text-emerald-950">
              {["Track challenge teams", "Accept invite links", "Submit solution work"].map((item) => (
                <li key={item} className="flex gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 text-teal" />
                  {item}
                </li>
              ))}
            </ul>
          </FeatureCard>
        </div>
        <Card className="self-start">
          <StudentSignupForm />
        </Card>
      </div>
    </section>
  );
}
