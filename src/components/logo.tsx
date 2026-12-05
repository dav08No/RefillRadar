import { cx } from "./ui";

/** Bildmarke: Radar mit Ringen, Sweep und einem «Ping» = Produkt, das gleich auffällt. */
export function LogoMark({ className, onBrand = false }: { className?: string; onBrand?: boolean }) {
  // Auf der dunklen Markenfläche: heller Kreis, Linien in Markenfarbe
  const bg = onBrand ? "var(--rr-brand-ink)" : "var(--rr-accent)";
  const fg = onBrand ? "var(--rr-brand)" : "var(--rr-accent-ink)";
  return (
    <svg viewBox="0 0 32 32" className={cx("h-8 w-8 shrink-0", className)} aria-hidden="true">
      <circle cx="16" cy="16" r="15" fill={bg} />
      <circle cx="16" cy="16" r="10" fill="none" stroke={fg} strokeOpacity="0.35" strokeWidth="1.5" />
      <circle cx="16" cy="16" r="5" fill="none" stroke={fg} strokeOpacity="0.35" strokeWidth="1.5" />
      <path d="M16 16 L16 1 A15 15 0 0 1 29.4 9.2 Z" fill={fg} fillOpacity="0.22" />
      <path d="M16 16 L16 1" stroke={fg} strokeWidth="2" strokeLinecap="round" />
      <circle cx="22.5" cy="9" r="2.6" fill="var(--rr-ping)" stroke={fg} strokeWidth="1.2" />
    </svg>
  );
}

/** Wortmarke. `onBrand` für die dunkle Petrol-Fläche. */
export function Logo({ className, onBrand = false }: { className?: string; onBrand?: boolean }) {
  return (
    <span className={cx("inline-flex items-center gap-2", className)}>
      <LogoMark onBrand={onBrand} />
      <span className={cx("font-display text-xl font-bold tracking-tight", onBrand ? "text-brand-ink" : "text-ink")}>
        Refill<span className={onBrand ? "text-ping" : "text-accent"}>Radar</span>
      </span>
    </span>
  );
}
