import Link from "next/link";
import { BottomNav, SideNav } from "@/components/client";
import { Logo } from "@/components/logo";
import { requireUser } from "@/lib/auth";
import { t } from "@/lib/i18n/de-CH";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  await requireUser();
  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[17rem_1fr]">
      <a href="#inhalt" className="sr-only-focusable fixed left-4 top-4 z-30 rounded-lg bg-accent px-4 py-2 text-accent-ink">
        Zum Inhalt springen
      </a>
      <SideNav
        logo={<Logo onBrand />}
        footer={
          <p className="flex flex-col gap-1">
            <span>{t.app.tagline}</span>
            <span className="flex gap-3">
              <Link href="/datenschutz" className="underline hover:text-brand-ink">{t.legal.privacy}</Link>
              <Link href="/impressum" className="underline hover:text-brand-ink">{t.legal.imprint}</Link>
            </span>
          </p>
        }
      />
      <div
        className="mx-auto flex min-h-dvh w-full max-w-xl flex-col pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))] md:max-w-3xl pl-[max(16px,env(safe-area-inset-left,0px))] pr-[max(16px,env(safe-area-inset-right,0px))] lg:max-w-6xl lg:px-10 lg:pb-12 pt-[env(safe-area-inset-top,0px)] lg:pt-10"
      >
        <div className="flex h-14 items-center lg:hidden">
          <Link href="/" aria-label="RefillRadar, zur Übersicht" className="rounded-lg">
            <Logo />
          </Link>
        </div>
        <main id="inhalt" className="flex flex-1 flex-col">
          {children}
        </main>
      </div>
      <BottomNav />
    </div>
  );
}
