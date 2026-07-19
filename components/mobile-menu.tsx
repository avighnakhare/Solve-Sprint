"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { ButtonLink } from "@/components/ui";

type NavLink = {
  href: string;
  label: string;
};

export function MobileMenu({ links, cta }: { links: NavLink[]; cta: NavLink }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-ink shadow-sm focus:outline-none focus:ring-4 focus:ring-blue/20"
        aria-expanded={open}
        aria-label={open ? "Close navigation" : "Open navigation"}
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>
      {open ? (
        <div className="absolute inset-x-4 top-16 z-50 rounded-[1.5rem] border border-slate-200 bg-white p-4 shadow-premium">
          <div className="grid gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-2xl px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-cream hover:text-ink"
              >
                {link.label}
              </Link>
            ))}
          </div>
          <ButtonLink href={cta.href} className="mt-3 w-full" onClick={() => setOpen(false)}>
            {cta.label}
          </ButtonLink>
        </div>
      ) : null}
    </div>
  );
}
