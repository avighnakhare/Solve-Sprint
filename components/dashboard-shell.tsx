import Link from "next/link";
import type { ReactNode } from "react";

type WorkspaceAudience = "student" | "organization" | "admin";

const workspaceNav: Record<WorkspaceAudience, Array<{ href: string; label: string }>> = {
  student: [
    { href: "/student/my-challenges", label: "My challenges" },
    { href: "/challenges", label: "Browse" },
    { href: "/student/profile", label: "Profile" }
  ],
  organization: [
    { href: "/org/dashboard", label: "Overview" },
    { href: "/org/challenges/new", label: "New challenge" },
    { href: "/challenges", label: "Public directory" }
  ],
  admin: [
    { href: "/admin", label: "Review queue" },
    { href: "/challenges", label: "Public directory" },
    { href: "/leaderboard", label: "Recognition" }
  ]
};

export function DashboardShell({
  audience,
  title,
  body,
  actions,
  children
}: {
  audience: WorkspaceAudience;
  title: string;
  body?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="workspace-page" data-workspace={audience}>
      <header className="workspace-header">
        <Link href="/" className="workspace-brand" aria-label="SolveSprint home">
          <span aria-hidden="true">S</span>
          <strong>SolveSprint</strong>
        </Link>
        <nav aria-label={`${audience} workspace navigation`}>
          {workspaceNav[audience].map((item) => <Link key={item.href} href={item.href}>{item.label}</Link>)}
        </nav>
        <Link href="/logout" className="workspace-logout">Log out</Link>
      </header>
      <div className="workspace-shell">
        <div className="workspace-heading">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p>{audience === "admin" ? "Platform operations" : `${audience} workspace`}</p>
            <h1>{title}</h1>
            {body ? <span>{body}</span> : null}
          </div>
          {actions ? <div className="workspace-heading__actions">{actions}</div> : null}
          </div>
        </div>
        <div className="workspace-content">{children}</div>
      </div>
    </section>
  );
}
