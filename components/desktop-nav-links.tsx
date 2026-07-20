"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type PublicNavLink = {
  href: string;
  label: string;
};

export function isCurrentRoute(pathname: string, href: string) {
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
}

export function DesktopNavLinks({ links }: { links: PublicNavLink[] }) {
  const pathname = usePathname();

  return (
    <div className="site-nav-links">
      {links.map((link) => {
        const current = isCurrentRoute(pathname, link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className="site-nav-link"
            aria-current={current ? "page" : undefined}
          >
            {link.label}
          </Link>
        );
      })}
    </div>
  );
}
