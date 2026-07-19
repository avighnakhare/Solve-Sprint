import Link from "next/link";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "warm" | "danger";
type Tone = "slate" | "teal" | "amber" | "rose" | "blue" | "green" | "orange" | "lavender" | "pink" | "navy";

export function buttonClasses(variant: Variant = "primary", className?: string) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition duration-200 focus:outline-none focus:ring-4 disabled:cursor-not-allowed disabled:opacity-60",
    variant === "primary" &&
      "bg-midnight text-white shadow-sm hover:-translate-y-0.5 hover:bg-ink hover:shadow-lift focus:ring-midnight/15",
    variant === "secondary" &&
      "border border-slate-200 bg-white text-ink shadow-sm hover:-translate-y-0.5 hover:border-orange/50 hover:bg-cream focus:ring-orange/20",
    variant === "ghost" && "text-slate-700 hover:bg-white/70 hover:text-ink focus:ring-blue/15",
    variant === "warm" &&
      "bg-orange text-midnight shadow-sm hover:-translate-y-0.5 hover:bg-peach hover:shadow-lift focus:ring-orange/25",
    variant === "danger" &&
      "bg-rose-600 text-white shadow-sm hover:-translate-y-0.5 hover:bg-rose-700 hover:shadow-lift focus:ring-rose-500/20",
    className
  );
}

export function Button({
  variant = "primary",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button className={buttonClasses(variant, className)} {...props} />;
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
  className,
  onClick
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <Link href={href} className={buttonClasses(variant, className)} onClick={onClick}>
      {children}
    </Link>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-[1.5rem] border border-slate-200/80 bg-white p-6 shadow-card", className)}>
      {children}
    </div>
  );
}

export function GlassCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-[1.75rem] border border-white/70 bg-white/65 p-6 shadow-premium backdrop-blur", className)}>
      {children}
    </div>
  );
}

export function Badge({
  children,
  tone = "slate",
  className
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold",
        tone === "slate" && "border-slate-200 bg-slate-50 text-slate-700",
        tone === "teal" && "border-teal/20 bg-teal/10 text-teal",
        tone === "amber" && "border-amber-200 bg-amber-50 text-amber-800",
        tone === "rose" && "border-rose-200 bg-rose-50 text-rose-700",
        tone === "blue" && "border-sky-200 bg-sky-50 text-sky-800",
        tone === "green" && "border-green/50 bg-mint/60 text-emerald-900",
        tone === "orange" && "border-orange/40 bg-peach/60 text-orange-900",
        tone === "lavender" && "border-violet-200 bg-lavender/70 text-violet-900",
        tone === "pink" && "border-pink/70 bg-pink/60 text-pink-900",
        tone === "navy" && "border-midnight bg-midnight text-white",
        className
      )}
    >
      {children}
    </span>
  );
}

export function EmptyState({
  title,
  body,
  actions,
  icon
}: {
  title: string;
  body: string;
  actions?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="rounded-[1.75rem] border border-dashed border-orange/40 bg-gradient-to-br from-white via-cream to-sky/30 p-8 text-center shadow-card">
      {icon ? <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-teal shadow-sm">{icon}</div> : null}
      <h2 className="text-2xl font-semibold tracking-tight text-ink">{title}</h2>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-muted">{body}</p>
      {actions ? <div className="mt-6 flex flex-wrap justify-center gap-3">{actions}</div> : null}
    </div>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  body,
  actions,
  align = "left"
}: {
  eyebrow?: string;
  title: string;
  body?: string;
  actions?: ReactNode;
  align?: "left" | "center";
}) {
  return (
    <div className={cn("flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between", align === "center" && "items-center text-center sm:flex-col")}>
      <div>
        {eyebrow ? <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal">{eyebrow}</p> : null}
        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{title}</h2>
        {body ? <p className="mt-3 max-w-2xl text-base leading-7 text-muted">{body}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  body,
  actions
}: {
  eyebrow?: string;
  title: string;
  body?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow ? <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal">{eyebrow}</p> : null}
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-5xl">{title}</h1>
        {body ? <p className="mt-3 max-w-2xl text-base leading-7 text-muted">{body}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
    </div>
  );
}

export function StatCard({ label, value, tone = "blue" }: { label: string; value: string | number; tone?: Tone }) {
  return (
    <Card className="relative overflow-hidden p-5">
      <div
        className={cn(
          "absolute inset-x-0 top-0 h-1",
          tone === "blue" && "bg-blue",
          tone === "green" && "bg-green",
          tone === "orange" && "bg-orange",
          tone === "lavender" && "bg-lavender",
          tone === "pink" && "bg-pink",
          tone === "teal" && "bg-teal",
          tone === "navy" && "bg-midnight",
          tone === "slate" && "bg-slate-300",
          tone === "amber" && "bg-amber-300",
          tone === "rose" && "bg-rose-400"
        )}
      />
      <p className="text-sm font-medium text-muted">{label}</p>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-ink">{value}</p>
    </Card>
  );
}

export function FeatureCard({
  title,
  body,
  icon,
  tone = "blue",
  children
}: {
  title: string;
  body?: string;
  icon?: ReactNode;
  tone?: Tone;
  children?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-[1.5rem] border p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lift",
        tone === "blue" && "border-sky-200 bg-sky/70",
        tone === "green" && "border-green/60 bg-mint/70",
        tone === "orange" && "border-orange/50 bg-peach/70",
        tone === "lavender" && "border-violet-200 bg-lavender/75",
        tone === "pink" && "border-pink/70 bg-pink/65",
        tone === "teal" && "border-teal/20 bg-teal/10",
        tone === "navy" && "border-midnight bg-midnight text-white",
        tone === "slate" && "border-slate-200 bg-white",
        tone === "amber" && "border-amber-200 bg-amber-50",
        tone === "rose" && "border-rose-200 bg-rose-50"
      )}
    >
      {icon ? (
        <div
          className={cn(
            "mb-4",
            tone === "navy" ? "text-amber-300" : "text-orange-600/90",
            tone === "blue" && "text-sky-700",
            tone === "green" && "text-emerald-700",
            tone === "orange" && "text-orange-700",
            tone === "lavender" && "text-violet-700",
            tone === "pink" && "text-pink-700",
            tone === "teal" && "text-teal-700",
            tone === "slate" && "text-slate-600"
          )}
        >
          <div className="scale-110 origin-left">{icon}</div>
        </div>
      ) : null}
      <h3 className={cn("text-lg font-semibold tracking-tight", tone === "navy" ? "text-white" : "text-ink")}>{title}</h3>
      {body ? <p className={cn("mt-2 text-sm leading-6", tone === "navy" ? "text-slate-200" : "text-slate-700")}>{body}</p> : null}
      {children ? <div className="mt-4">{children}</div> : null}
    </div>
  );
}

export function GradientPanel({
  children,
  className
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("rounded-[2rem] border border-orange/30 bg-gradient-to-br from-peach via-cream to-sky p-8 shadow-premium", className)}>
      {children}
    </div>
  );
}

export function FormField({
  label,
  name,
  error,
  hint,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  name: string;
  error?: string;
  hint?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="text-sm font-semibold text-slate-800">{label}</span>
      <input
        name={name}
        className={cn(
          "field-focus mt-2 w-full rounded-2xl border bg-white px-4 py-3 text-sm text-ink shadow-sm placeholder:text-slate-400",
          error ? "border-rose-300" : "border-slate-200"
        )}
        {...props}
      />
      {hint ? <span className="mt-1 block text-xs text-slate-500">{hint}</span> : null}
      {error ? <span className="mt-1 block text-sm text-rose-600">{error}</span> : null}
    </label>
  );
}

export function TextAreaField({
  label,
  name,
  error,
  hint,
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  name: string;
  error?: string;
  hint?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="text-sm font-semibold text-slate-800">{label}</span>
      <textarea
        name={name}
        className={cn(
          "field-focus mt-2 min-h-32 w-full rounded-2xl border bg-white px-4 py-3 text-sm leading-6 text-ink shadow-sm placeholder:text-slate-400",
          error ? "border-rose-300" : "border-slate-200"
        )}
        {...props}
      />
      {hint ? <span className="mt-1 block text-xs text-slate-500">{hint}</span> : null}
      {error ? <span className="mt-1 block text-sm text-rose-600">{error}</span> : null}
    </label>
  );
}

export function SelectField({
  label,
  name,
  error,
  children,
  className,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  name: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="text-sm font-semibold text-slate-800">{label}</span>
      <select
        name={name}
        className={cn(
          "field-focus mt-2 w-full rounded-2xl border bg-white px-4 py-3 text-sm text-ink shadow-sm",
          error ? "border-rose-300" : "border-slate-200"
        )}
        {...props}
      >
        {children}
      </select>
      {error ? <span className="mt-1 block text-sm text-rose-600">{error}</span> : null}
    </label>
  );
}

export function CheckboxField({
  label,
  name,
  error,
  defaultChecked,
  value
}: {
  label: ReactNode;
  name: string;
  error?: string;
  defaultChecked?: boolean;
  value?: string;
}) {
  return (
    <label className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm leading-6 text-slate-700 shadow-sm transition hover:border-orange/50 hover:bg-cream/40">
      <input
        type="checkbox"
        name={name}
        value={value}
        defaultChecked={defaultChecked}
        className="mt-1 h-4 w-4 rounded border-slate-300 text-teal focus:ring-blue"
      />
      <span>
        {label}
        {error ? <span className="mt-1 block text-rose-600">{error}</span> : null}
      </span>
    </label>
  );
}

export function Notice({
  children,
  tone = "success"
}: {
  children: ReactNode;
  tone?: "success" | "error" | "info";
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border px-4 py-3 text-sm shadow-sm",
        tone === "success" && "border-green/50 bg-mint/60 text-emerald-900",
        tone === "error" && "border-rose-200 bg-rose-50 text-rose-700",
        tone === "info" && "border-sky-200 bg-sky-50 text-sky-800"
      )}
    >
      {children}
    </div>
  );
}
