// RefillRadar UI-Bausteine (Server-kompatibel). Siehe DESIGN.md.
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import type { Status } from "@/lib/stock";
import { t } from "@/lib/i18n/de-CH";

export function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

/* ------------------------------------------------------------------ Button */

type Variant = "primary" | "secondary" | "danger" | "ghost";
type Size = "lg" | "md";

export function buttonClass(variant: Variant = "primary", size: Size = "lg", full = true) {
  return cx(
    "inline-flex items-center justify-center gap-2 font-semibold select-none",
    "rounded-[var(--radius-control)] transition-[transform,background-color] active:scale-[0.98]",
    "disabled:opacity-50 disabled:pointer-events-none",
    size === "lg" ? "min-h-14 px-5 text-lg" : "min-h-12 px-4 text-base",
    full && "w-full",
    variant === "primary" && "bg-accent text-accent-ink hover:brightness-110",
    variant === "secondary" && "bg-surface text-ink border-2 border-line hover:border-ink-2",
    variant === "danger" && "bg-low text-white dark:text-bg hover:brightness-110",
    variant === "ghost" && "text-accent underline-offset-4 hover:underline",
  );
}

export function Button({
  variant = "primary",
  size = "lg",
  full = true,
  className,
  ...props
}: ComponentProps<"button"> & { variant?: Variant; size?: Size; full?: boolean }) {
  return <button className={cx(buttonClass(variant, size, full), className)} {...props} />;
}

export function ButtonLink({
  variant = "primary",
  size = "lg",
  full = true,
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; size?: Size; full?: boolean }) {
  return <Link className={cx(buttonClass(variant, size, full), className)} {...props} />;
}

/* -------------------------------------------------------------------- Card */

export function Card({ className, ...props }: ComponentProps<"section">) {
  return (
    <section
      className={cx("rounded-[var(--radius-card)] bg-surface p-5 shadow-[var(--shadow-card)]", className)}
      {...props}
    />
  );
}

/* ----------------------------------------------------------- Status / Ampel */

const statusStyle: Record<Status, { text: string; bg: string; fill: string }> = {
  low: { text: "text-low", bg: "bg-low-bg", fill: "bg-low-fill" },
  warn: { text: "text-warn", bg: "bg-warn-bg", fill: "bg-warn-fill" },
  ok: { text: "text-ok", bg: "bg-ok-bg", fill: "bg-ok-fill" },
  idle: { text: "text-idle", bg: "bg-idle-bg", fill: "bg-idle-fill" },
};

export function statusClasses(status: Status) {
  return statusStyle[status];
}

/** Ampel-Symbol: jede Stufe hat eine eigene Form (nicht nur Farbe). */
export function StatusIcon({ status, className }: { status: Status; className?: string }) {
  const common = { className: cx("h-5 w-5 shrink-0", className), viewBox: "0 0 20 20", "aria-hidden": true } as const;
  switch (status) {
    case "low": // Dreieck mit Ausrufezeichen
      return (
        <svg {...common}>
          <path d="M10 2.5 18.5 17h-17L10 2.5Z" fill="currentColor" />
          <path d="M10 8v4.2M10 14.2v.3" stroke="var(--rr-surface)" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "warn": // Uhr
      return (
        <svg {...common}>
          <circle cx="10" cy="10" r="8" fill="currentColor" />
          <path d="M10 5.5V10l3 2" stroke="var(--rr-surface)" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case "ok": // Haken
      return (
        <svg {...common}>
          <circle cx="10" cy="10" r="8" fill="currentColor" />
          <path d="m6.5 10.2 2.3 2.3 4.7-4.9" stroke="var(--rr-surface)" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default: // Strich
      return (
        <svg {...common}>
          <circle cx="10" cy="10" r="8" fill="currentColor" />
          <path d="M6.5 10h7" stroke="var(--rr-surface)" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
  }
}

export function StatusBadge({ status, className }: { status: Status; className?: string }) {
  const s = statusStyle[status];
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold",
        s.text,
        s.bg,
        className,
      )}
    >
      <StatusIcon status={status} />
      {t.status[status]}
    </span>
  );
}

/** Reichweiten-Balken. Skala: 0–30 Tage (bzw. 0–4 Packungen). Rein dekorativ. */
export function RangeMeter({ status, ratio }: { status: Status; ratio: number }) {
  const pct = Math.max(3, Math.min(100, ratio * 100));
  return (
    <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
      <div className={cx("h-full rounded-full", statusStyle[status].fill)} style={{ width: `${pct}%` }} />
      {/* Markierungen bei 7 und 14 Tagen */}
      <span className="absolute top-0 h-full w-0.5 bg-surface" style={{ left: `${(7 / 30) * 100}%` }} />
      <span className="absolute top-0 h-full w-0.5 bg-surface" style={{ left: `${(14 / 30) * 100}%` }} />
    </div>
  );
}

/* ------------------------------------------------------------------ Formular */

export function Field({
  id,
  label,
  hint,
  error,
  optional,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-semibold">
        {label}
        {optional && <span className="ml-1 font-normal text-ink-2">({t.product.optional})</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-sm text-ink-2">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="flex items-center gap-1.5 text-sm font-semibold text-low">
          <StatusIcon status="low" className="h-4 w-4" />
          {error}
        </p>
      )}
    </div>
  );
}

export const inputClass = cx(
  "min-h-14 w-full rounded-[var(--radius-control)] border-2 border-line bg-surface px-4 text-lg text-ink",
  "placeholder:text-ink-2/70 focus:border-accent focus:outline-none",
  "aria-[invalid=true]:border-low",
);

export function Input({ id, error, hint, ...props }: ComponentProps<"input"> & { error?: string; hint?: string }) {
  return (
    <input
      id={id}
      name={props.name ?? id}
      className={inputClass}
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
      {...props}
    />
  );
}

/** Grosse Auswahl-Kacheln (Radiogruppe) statt Dropdown. */
export function ChoiceGroup<V extends string>({
  name,
  legend,
  options,
  defaultValue,
  columns = 1,
}: {
  name: string;
  legend: string;
  options: Array<{ value: V; label: string; hint?: string }>;
  defaultValue: V;
  columns?: 1 | 2 | 3;
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1.5 font-semibold">{legend}</legend>
      <div className={cx("grid gap-2", columns === 2 && "sm:grid-cols-2", columns === 3 && "sm:grid-cols-3")}>
        {options.map((o) => (
          <label
            key={o.value}
            className={cx(
              "flex min-h-14 cursor-pointer items-start gap-3 rounded-[var(--radius-control)] border-2 border-line bg-surface px-4 py-3",
              "has-[:checked]:border-accent has-[:checked]:bg-accent-soft has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-accent",
            )}
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              defaultChecked={o.value === defaultValue}
              className="mt-1 h-5 w-5 shrink-0 accent-[var(--rr-accent)]"
            />
            <span className="flex flex-col">
              <span className="font-semibold">{o.label}</span>
              {o.hint && <span className="text-sm text-ink-2">{o.hint}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/* ------------------------------------------------------------------- Layout */

export function PageHeader({ title, back, action }: { title: string; back?: string; action?: ReactNode }) {
  return (
    <header className="flex items-center gap-3 pb-4 pt-2">
      {back && (
        <Link
          href={back}
          className="-ml-2 inline-flex h-12 w-12 items-center justify-center rounded-full text-ink hover:bg-surface-2"
          aria-label={t.nav.back}
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
      )}
      <h1 className="min-w-0 flex-1 truncate text-2xl font-bold">{title}</h1>
      {action}
    </header>
  );
}

export function Notice({ tone = "info", children }: { tone?: "info" | "error" | "success"; children: ReactNode }) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={cx(
        "rounded-[var(--radius-control)] px-4 py-3 font-semibold",
        tone === "error" && "bg-low-bg text-low",
        tone === "success" && "bg-ok-bg text-ok",
        tone === "info" && "bg-accent-soft text-ink",
      )}
    >
      {children}
    </p>
  );
}
