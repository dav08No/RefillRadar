import Link from "next/link";
import { LogoMark } from "@/components/logo";
import { t } from "@/lib/i18n/de-CH";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div
      className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-8 py-10"
      style={{
        paddingLeft: "max(16px, env(safe-area-inset-left, 0px))",
        paddingRight: "max(16px, env(safe-area-inset-right, 0px))",
      }}
    >
      <div className="flex flex-col items-center gap-3 text-center">
        <LogoMark className="h-16 w-16" />
        <p className="font-display text-3xl font-bold tracking-tight">
          Refill<span className="text-accent">Radar</span>
        </p>
        <p className="text-ink-2">{t.app.tagline}</p>
      </div>
      <main className="rounded-[var(--radius-card)] bg-surface p-6 shadow-[var(--shadow-card)]">{children}</main>
      <p className="flex justify-center gap-4 text-sm text-ink-2">
        <Link href="/datenschutz" className="underline">{t.legal.privacy}</Link>
        <Link href="/impressum" className="underline">{t.legal.imprint}</Link>
      </p>
    </div>
  );
}
