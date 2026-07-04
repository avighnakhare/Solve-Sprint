import Link from "next/link";

export function Footer() {
  const links = [
    { href: "/challenges", label: "Challenges" },
    { href: "/student/signup", label: "For Students" },
    { href: "/organization/signup", label: "For Organizations" },
    { href: "/rules", label: "Rules" },
    { href: "/privacy", label: "Privacy" },
    { href: "/terms", label: "Terms" }
  ];

  return (
    <footer className="border-t border-orange/20 bg-gradient-to-br from-cream via-white to-sky/35">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 text-sm text-muted sm:px-6 md:grid-cols-[1fr_auto] lg:px-8">
        <div>
          <Link href="/" className="text-lg font-semibold text-ink">
            SolveSprint
          </Link>
          <p className="mt-3 max-w-xl leading-6">
            A youth innovation platform for scoped challenges, team formation, submissions, review, and recognition.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 md:max-w-md md:justify-end">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="rounded-full border border-orange/20 bg-white/70 px-4 py-2 font-semibold text-slate-700 hover:bg-white hover:text-ink">
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
