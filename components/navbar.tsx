import Link from "next/link";
import { LogOut, Plus, UserRound } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { ButtonLink } from "@/components/ui";
import { Role } from "@/lib/db-types";
import { MobileMenu } from "@/components/mobile-menu";
import { DesktopNavLinks } from "@/components/desktop-nav-links";

export async function Navbar() {
  const user = await getCurrentUser();
  const links = user?.effectiveRole === Role.ADMIN
    ? [
        { href: "/admin", label: "Admin" },
        { href: "/challenges", label: "Challenges" },
        { href: "/leaderboard", label: "Leaderboard" }
      ]
    : user?.organizationProfile
      ? [
          { href: "/org/dashboard", label: "Dashboard" },
          { href: "/org/challenges/new", label: "Create Challenge" },
          { href: "/challenges", label: "Directory" }
        ]
      : user?.studentProfile
        ? [
            { href: "/challenges", label: "Challenges" },
            { href: "/student/my-challenges", label: "My Challenges" },
            { href: "/student/profile", label: "Profile" }
          ]
        : [
            { href: "/challenges", label: "Challenges" },
            { href: "/leaderboard", label: "Leaderboard" },
            { href: "/student/signup", label: "For Students" },
            { href: "/organization/signup", label: "For Organizations" }
          ];
  const cta = user
    ? { href: "/logout", label: "Logout" }
    : { href: "/student/signup", label: "Join" };

  return (
    <header className="sticky top-0 z-40 border-b border-orange/20 bg-cream/88 backdrop-blur-xl">
      <nav className="relative mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="site-brand flex min-h-11 items-center gap-2 text-lg font-semibold tracking-tight text-ink">
          <span className="site-brand__mark flex h-9 w-9 items-center justify-center rounded-md bg-midnight text-sm font-bold text-white">
            <i aria-hidden="true" />
          </span>
          <span className="site-brand__copy"><strong>SolveSprint</strong><small>Student innovation league</small></span>
        </Link>
        <DesktopNavLinks links={links} />
        <div className="hidden items-center gap-2 lg:flex">
          {user ? (
            <ButtonLink href="/logout" variant="secondary" className="min-h-11 px-4 py-2">
              <LogOut className="h-4 w-4" />
              Logout
            </ButtonLink>
          ) : (
            <>
              <ButtonLink href="/login" variant="ghost" className="min-h-11 px-4 py-2">
                <UserRound className="h-4 w-4" />
                Login
              </ButtonLink>
              <ButtonLink href="/student/signup" variant="warm" className="min-h-11 px-4 py-2">
                <Plus className="h-4 w-4" />
                Join
              </ButtonLink>
            </>
          )}
        </div>
        <MobileMenu links={links} cta={cta} />
      </nav>
    </header>
  );
}
