import Link from "next/link";
import { LogOut, Plus, Sparkles, UserRound } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { ButtonLink } from "@/components/ui";
import { Role } from "@/lib/db-types";
import { MobileMenu } from "@/components/mobile-menu";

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
        <Link href="/" className="flex items-center gap-2 text-lg font-semibold tracking-tight text-ink">
          <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-midnight text-white shadow-sm">
            <Sparkles className="h-4 w-4" />
          </span>
          <span>SolveSprint</span>
        </Link>
        <div className="hidden items-center gap-2 rounded-full border border-orange/20 bg-white/70 p-1 text-sm font-semibold text-slate-700 shadow-sm md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="rounded-full px-3 py-2 hover:bg-cream hover:text-ink">
              {link.label}
            </Link>
          ))}
        </div>
        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <ButtonLink href="/logout" variant="secondary" className="px-4 py-2">
              <LogOut className="h-4 w-4" />
              Logout
            </ButtonLink>
          ) : (
            <>
              <ButtonLink href="/login" variant="ghost" className="px-4 py-2">
                <UserRound className="h-4 w-4" />
                Login
              </ButtonLink>
              <ButtonLink href="/student/signup" variant="warm" className="px-4 py-2">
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
