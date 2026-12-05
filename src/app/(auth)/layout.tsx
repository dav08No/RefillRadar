import Link from "next/link";
import { LogoMark } from "@/components/logo";
import { t } from "@/lib/i18n/de-CH";

const POINTS = [
  "Sieht, wie lange jedes Produkt noch reicht",
  "Meldet sich rechtzeitig, bevor etwas ausgeht",
  "Deine Daten bleiben in der Schweiz",
];

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      {/* Markenfläche (nur Desktop) */}
      <aside className="relative hidden overflow-hidden bg-brand px-14 py-12 text-brand-ink lg:flex lg:flex-col">
        <p className="flex items-center gap-3 font-display text-2xl font-bold tracking-tight">
          <LogoMark className="h-10 w-10" onBrand />
          <span>
            Refill<span className="text-ping">Radar</span>
          </span>
        </p>
        <div className="my-auto flex max-w-md flex-col gap-8">
          <h2 className="font-display text-5xl font-bold leading-[1.05]">{t.app.tagline}</h2>
          <ul className="flex flex-col gap-4 text-lg text-brand-ink-2">
            {POINTS.map((p) => (
              <li key={p} className="flex items-start gap-3">
                <span className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-ping" aria-hidden="true" />
                {p}
              </li>
            ))}
          </ul>
        </div>
        {/* Radar-Ringe als ruhiger Hintergrund */}
        <svg viewBox="0 0 400 400" className="pointer-events-none absolute -bottom-40 -right-40 h-[34rem] w-[34rem] text-brand-ink opacity-[0.07]" aria-hidden="true">
          {[60, 120, 180].map((r) => (
            <circle key={r} cx="200" cy="200" r={r} fill="none" stroke="currentColor" strokeWidth="2" />
          ))}
          <path d="M200 200 L200 20 A180 180 0 0 1 356 110 Z" fill="currentColor" />
        </svg>
      </aside>

      <div
        className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-8 py-10"
        style={{
          paddingLeft: "max(16px, env(safe-area-inset-left, 0px))",
          paddingRight: "max(16px, env(safe-area-inset-right, 0px))",
        }}
      >
        <div className="flex flex-col items-center gap-3 text-center lg:hidden">
          <LogoMark className="h-16 w-16" />
          <p className="font-display text-3xl font-bold tracking-tight">
            Refill<span className="text-accent">Radar</span>
          </p>
          <p className="text-ink-2">{t.app.tagline}</p>
        </div>
        <main className="rounded-[var(--radius-card)] bg-surface p-6 shadow-[var(--shadow-card)] lg:p-8">{children}</main>
        <p className="flex justify-center gap-4 text-sm text-ink-2">
          <Link href="/datenschutz" className="underline">{t.legal.privacy}</Link>
          <Link href="/impressum" className="underline">{t.legal.imprint}</Link>
        </p>
      </div>
    </div>
  );
}
