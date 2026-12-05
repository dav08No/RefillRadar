import { cx } from "./ui";

/** Bildmarke: Radar mit Ringen, Sweep und einem «Ping» = Produkt, das gleich auffällt. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cx("h-8 w-8", className)} aria-hidden="true">
      <circle cx="16" cy="16" r="15" fill="var(--rr-accent)" />
      <circle cx="16" cy="16" r="10" fill="none" stroke="var(--rr-accent-ink)" strokeOpacity="0.35" strokeWidth="1.5" />
      <circle cx="16" cy="16" r="5" fill="none" stroke="var(--rr-accent-ink)" strokeOpacity="0.35" strokeWidth="1.5" />
      <path d="M16 16 L16 1 A15 15 0 0 1 29.4 9.2 Z" fill="var(--rr-accent-ink)" fillOpacity="0.28" />
      <path d="M16 16 L16 1" stroke="var(--rr-accent-ink)" strokeWidth="2" strokeLinecap="round" />
      <circle cx="22.5" cy="9" r="2.6" fill="var(--rr-warn-fill)" stroke="var(--rr-accent-ink)" strokeWidth="1.2" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-2", className)}>
      <LogoMark />
      <span className="font-display text-xl font-bold tracking-tight">
        Refill<span className="text-accent">Radar</span>
      </span>
    </span>
  );
}
