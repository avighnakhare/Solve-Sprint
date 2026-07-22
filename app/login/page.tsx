import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell, loginAuthImage } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/forms/login-form";

export const metadata: Metadata = {
  title: "Log in | SolveSprint",
  description: "Return to your SolveSprint challenges, teams, submissions, and reviews."
};

export default function LoginPage({ searchParams }: { searchParams: { next?: string } }) {
  return (
    <AuthShell
      image={loginAuthImage}
      visualLabel="About the SolveSprint innovation league"
      visualEyebrow="SolveSprint • Innovation League"
      visualHeadline="Keep the sprint moving."
      visualSupportingText="Return to your challenges, teams, submissions, reviews, and results."
      visualMetadata="Students • Hosts • Judges"
      headerPrompt="New to SolveSprint?"
      headerLinkLabel="Join"
      headerLinkHref="/student/signup"
      pageClassName="auth-login-page"
    >
      <div className="auth-login-content">
        <header className="student-signup-intro auth-login-intro">
          <p>Welcome back</p>
          <h1>Log in to SolveSprint.</h1>
          <span>Use the email associated with your account.</span>
          <small>
            New to SolveSprint? <Link href="/student/signup">Join</Link>
          </small>
        </header>

        <LoginForm next={searchParams.next} />

        <section className="auth-login-registration" aria-labelledby="auth-login-registration-heading">
          <h2 id="auth-login-registration-heading">Account portals</h2>
          <div>
            <Link href="/student/signup">
              Join as a student <span aria-hidden="true">→</span>
            </Link>
            <Link href="/organization/signup">
              Host a challenge <span aria-hidden="true">→</span>
            </Link>
            <Link href="/admin">
              Admin login <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>

        <footer className="auth-login-utility" aria-label="Account access policies">
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/rules">Rules</Link>
          <span>© {new Date().getFullYear()} SolveSprint</span>
        </footer>
      </div>
    </AuthShell>
  );
}
