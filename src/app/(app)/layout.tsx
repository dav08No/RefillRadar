import Link from "next/link";
import { BottomNav } from "@/components/client";
import { Logo } from "@/components/logo";
import { requireUser } from "@/lib/auth";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  await requireUser();
  return (
    <>
      <a href="#inhalt" className="sr-only-focusable fixed left-4 top-4 z-30 rounded-lg bg-accent px-4 py-2 text-accent-ink">
        Zum Inhalt springen
      </a>
      <div
        className="mx-auto flex min-h-dvh max-w-xl flex-col"
        style={{
          paddingLeft: "max(16px, env(safe-area-inset-left, 0px))",
          paddingRight: "max(16px, env(safe-area-inset-right, 0px))",
          paddingTop: "env(safe-area-inset-top, 0px)",
          paddingBottom: "calc(5.5rem + env(safe-area-inset-bottom, 0px))",
        }}
      >
        <div className="flex h-14 items-center">
          <Link href="/" aria-label="RefillRadar, zur Übersicht" className="rounded-lg">
            <Logo />
          </Link>
        </div>
        <main id="inhalt" className="flex flex-1 flex-col">
          {children}
        </main>
      </div>
      <BottomNav />
    </>
  );
}
