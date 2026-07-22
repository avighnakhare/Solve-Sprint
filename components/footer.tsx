import Link from "next/link";
import { SiteBrand } from "@/components/site-brand";

const footerGroups = [
  {
    title: "Explore",
    links: [
      { href: "/challenges", label: "Challenges" },
      { href: "/leaderboard", label: "Leaderboard" },
      { href: "/about", label: "About" }
    ]
  },
  {
    title: "Participate",
    links: [
      { href: "/student/signup", label: "For Students" },
      { href: "/organization/signup", label: "For Organizations" }
    ]
  },
  {
    title: "Legal",
    links: [
      { href: "/rules", label: "Rules" },
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" }
    ]
  }
];

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <Link href="/" aria-label="SolveSprint home"><SiteBrand /></Link>
          <p>
            A youth innovation platform for scoped challenges, team formation,
            submissions, review, and recognition.
          </p>
        </div>

        <nav className="site-footer__nav" aria-label="Footer navigation">
          {footerGroups.map((group) => (
            <section key={group.title} aria-labelledby={`footer-${group.title.toLowerCase()}`}>
              <h2 id={`footer-${group.title.toLowerCase()}`}>{group.title}</h2>
              <ul>
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </nav>
      </div>
      <div className="site-footer__bottom">
        <span>REAL PROBLEMS / STUDENT TEAMS / FINISHED WORK</span>
        <strong>SS / 2026</strong>
      </div>
    </footer>
  );
}
