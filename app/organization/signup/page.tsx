import { Building2, CheckCircle2 } from "lucide-react";
import { Card, FeatureCard, PageHeader } from "@/components/ui";
import { OrganizationSignupForm } from "@/components/forms/organization-signup-form";

export default function OrganizationSignupPage() {
  return (
    <section className="bg-mist py-12 sm:py-16">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
        <div className="space-y-5">
          <PageHeader
            eyebrow="Organization Signup"
            title="Create an organization account."
            body="Challenges must be reviewed before they appear publicly."
          />
          <FeatureCard title="Challenge host tools" icon={<Building2 className="h-5 w-5" />} tone="orange">
            <ul className="space-y-3 text-sm leading-6 text-orange-950">
              {["Draft structured prompts", "Submit for admin review", "Track real teams and submissions"].map((item) => (
                <li key={item} className="flex gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 text-teal" />
                  {item}
                </li>
              ))}
            </ul>
          </FeatureCard>
        </div>
        <Card className="self-start">
          <OrganizationSignupForm />
        </Card>
      </div>
    </section>
  );
}
