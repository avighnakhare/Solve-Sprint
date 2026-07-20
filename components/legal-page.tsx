import type { ReactNode } from "react";

export function LegalPage({
  eyebrow,
  title,
  intro,
  children
}: {
  eyebrow: string;
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <article className="legal-page">
      <header>
        <div className="legal-page__shell">
          <span className="legal-page__chapter" aria-hidden="true">SS / LEGAL</span>
          <p>{eyebrow}</p>
          <h1>{title}</h1>
          <span>{intro}</span>
          <small>Last updated July 20, 2026</small>
        </div>
      </header>
      <div className="legal-page__shell legal-page__content">{children}</div>
    </article>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2>{title}</h2>
      <div>{children}</div>
    </section>
  );
}
