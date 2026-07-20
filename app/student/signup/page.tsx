import type { Metadata } from "next";
import { StudentAuthShell } from "@/components/auth/auth-shell";
import { StudentSignupForm } from "@/components/forms/student-signup-form";

export const metadata: Metadata = {
  title: "Student registration | SolveSprint",
  description: "Create a SolveSprint student account and start building against real briefs."
};

export default function StudentSignupPage() {
  return (
    <StudentAuthShell>
      <StudentSignupForm />
    </StudentAuthShell>
  );
}
