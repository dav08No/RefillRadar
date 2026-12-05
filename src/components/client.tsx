"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Button, cx, inputClass } from "./ui";
import { t } from "@/lib/i18n/de-CH";

/** Absende-Knopf mit Ladezustand. */
export function SubmitButton({
  children,
  variant = "primary",
  pendingLabel = "Wird gespeichert …",
  ...props
}: {
  children: ReactNode;
  variant?: "primary" | "secondary" | "danger";
  pendingLabel?: string;
  name?: string;
  value?: string;
  formAction?: (formData: FormData) => void;
}) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      variant={variant}
      disabled={pending}
      aria-disabled={pending}
      {...props}
    >
      {pending ? pendingLabel : children}
    </Button>
  );
}

/** Zahlenfeld mit grossen −/+ Knöpfen (einhändig bedienbar). */
export function Stepper({
  id,
  name,
  label,
  defaultValue,
  min = 0,
  step = 1,
  onValueChange,
}: {
  id: string;
  name: string;
  label: string;
  defaultValue: number;
  min?: number;
  step?: number;
  onValueChange?: (v: number) => void;
}) {
  const [value, setValue] = useState(String(defaultValue));
  const num = Number(value.replace(",", "."));
  const set = (v: number) => {
    const next = Math.max(min, Math.round(v * 1000) / 1000);
    setValue(String(next));
    onValueChange?.(next);
  };
  const btn =
    "flex h-14 w-14 shrink-0 items-center justify-center rounded-[var(--radius-control)] bg-surface-2 text-2xl font-bold text-ink active:scale-95";
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <button
          type="button"
          className={btn}
          onClick={() => set((Number.isFinite(num) ? num : 0) - step)}
          aria-label={`${label}: weniger`}
        >
          −
        </button>
        <input
          id={id}
          name={name}
          inputMode="decimal"
          className={cx(inputClass, "num text-center text-2xl font-bold")}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            const n = Number(e.target.value.replace(",", "."));
            if (Number.isFinite(n)) onValueChange?.(n);
          }}
          required
        />
        <button
          type="button"
          className={btn}
          onClick={() => set((Number.isFinite(num) ? num : 0) + step)}
          aria-label={`${label}: mehr`}
        >
          +
        </button>
      </div>
    </div>
  );
}

/** Zweistufiges Bestätigen (ohne Browser-Dialog). Sendet ein Formular an `action`. */
export function ConfirmAction({
  trigger,
  question,
  confirmLabel,
  action,
  fields = {},
  extra,
}: {
  trigger: string;
  question: string;
  confirmLabel: string;
  action: (formData: FormData) => void | Promise<void>;
  fields?: Record<string, string>;
  extra?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const qid = useId();
  if (!open) {
    return (
      <Button type="button" variant="secondary" onClick={() => setOpen(true)}>
        {trigger}
      </Button>
    );
  }
  return (
    <form
      action={action}
      className="flex flex-col gap-3 rounded-[var(--radius-control)] bg-low-bg p-4"
      aria-labelledby={qid}
    >
      <p id={qid} className="font-semibold text-low">
        {question}
      </p>
      {Object.entries(fields).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      {extra}
      <SubmitButton variant="danger" pendingLabel="Wird gelöscht …">
        {confirmLabel}
      </SubmitButton>
      <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
        {t.product.cancel}
      </Button>
    </form>
  );
}

const NAV_ICONS = {
  overview: (
    <path d="M4 11.5 12 5l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1v-8.5Z" />
  ),
  add: <path d="M12 5v14M5 12h14" strokeWidth="2.6" />,
  settings: (
    <>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 2.8v2.6M12 18.6v2.6M21.2 12h-2.6M5.4 12H2.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8M18.5 18.5l-1.8-1.8M7.3 7.3 5.5 5.5" />
    </>
  ),
};

function useNavItems() {
  const path = usePathname();
  return [
    {
      href: "/",
      label: t.nav.overview,
      active: path === "/",
      icon: NAV_ICONS.overview,
    },
    {
      href: "/produkte/neu",
      label: t.nav.add,
      active: path === "/produkte/neu",
      icon: NAV_ICONS.add,
    },
    {
      href: "/einstellungen",
      label: t.nav.settings,
      active: path.startsWith("/einstellungen"),
      icon: NAV_ICONS.settings,
    },
  ];
}

function NavIcon({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cx("h-7 w-7 shrink-0", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

/** Untere Navigation (Handy/Tablet): gut mit dem Daumen erreichbar. */
export function BottomNav() {
  const items = useNavItems();
  return (
    <nav
      aria-label={t.nav.main}
      className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 backdrop-blur lg:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <ul className="mx-auto grid max-w-xl grid-cols-3">
        {items.map((it) => (
          <li key={it.href}>
            <Link
              href={it.href}
              aria-current={it.active ? "page" : undefined}
              className={cx(
                "flex min-h-16 flex-col items-center justify-center gap-0.5 text-sm font-semibold",
                it.active ? "text-accent" : "text-ink-2 hover:text-ink",
              )}
            >
              <NavIcon>{it.icon}</NavIcon>
              {it.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Seitenleiste (Desktop) auf der Petrol-Markenfläche. */
export function SideNav({
  logo,
  footer,
}: {
  logo: ReactNode;
  footer?: ReactNode;
}) {
  const items = useNavItems();
  return (
    <aside className="sticky top-0 hidden h-dvh flex-col gap-8 bg-brand px-5 py-7 text-brand-ink lg:flex">
      <Link
        href="/"
        aria-label="RefillRadar, zur Übersicht"
        className="rounded-lg px-2"
      >
        {logo}
      </Link>
      <nav aria-label={t.nav.main}>
        <ul className="flex flex-col gap-1">
          {items.map((it) => (
            <li key={it.href}>
              <Link
                href={it.href}
                aria-current={it.active ? "page" : undefined}
                className={cx(
                  "flex min-h-12 items-center gap-3 rounded-[var(--radius-control)] px-3 text-base font-semibold transition-colors",
                  it.active
                    ? "bg-brand-2 text-brand-ink"
                    : "text-brand-ink-2 hover:bg-brand-2/60 hover:text-brand-ink",
                )}
              >
                <NavIcon className="h-6 w-6">{it.icon}</NavIcon>
                {it.label}
                {it.active && (
                  <span
                    className="ml-auto h-2 w-2 rounded-full bg-ping"
                    aria-hidden="true"
                  />
                )}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mt-auto text-sm text-brand-ink-2">{footer}</div>
    </aside>
  );
}

/** Registriert den Service Worker (für Push und Installation). */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .catch(() => {});
    }
  }, []);
  return null;
}
