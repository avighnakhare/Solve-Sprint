import Link from "next/link";
import { KeyRound, ShieldCheck } from "lucide-react";
import { Card, FeatureCard, PageHeader } from "@/components/ui";
import { LoginForm } from "@/components/forms/login-form";

export default function LoginPage({ searchParams }: { searchParams: { next?: string } }) {
  return (
    <section className="bg-mist py-12 sm:py-16">
      <div className="mx-auto grid max-w-5xl gap-8 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
        <div className="space-y-5">
          <PageHeader title="Log in to SolveSprint." body="Use your student, organization, or admin account email." />
          <FeatureCard
            title="One account, role-aware workspace"
            body="Students, hosts, and admins land in the right workspace after login."
            icon={<ShieldCheck className="h-5 w-5" />}
            tone="blue"
          />
        </div>
        <Card className="self-start">
          <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-peach text-orange-950">
            <KeyRound className="h-5 w-5" />
          </div>
          <LoginForm next={searchParams.next} />
          <p className="mt-6 text-sm text-slate-600">
            New here? <Link href="/student/signup" className="font-semibold text-teal">Join as a student</Link> or{" "}
            <Link href="/organization/signup" className="font-semibold text-teal">post a challenge</Link>.
          </p>
        </Card>
      </div>
    </section>
  );
}
