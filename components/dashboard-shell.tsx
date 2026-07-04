import type { ReactNode } from "react";

export function DashboardShell({
  title,
  body,
  actions,
  children
}: {
  title: string;
  body?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="bg-mist py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-orange/20 bg-gradient-to-br from-white via-cream to-sky/40 p-6 shadow-card sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal">Workspace</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{title}</h1>
            {body ? <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{body}</p> : null}
          </div>
          {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
          </div>
        </div>
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}
