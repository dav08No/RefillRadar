import Link from "next/link";
import { Logo } from "@/components/logo";

export default function PublicLayout({ children }: LayoutProps<"/">) {
  return (
    <div
      className="mx-auto flex min-h-dvh max-w-2xl flex-col gap-6 py-8"
      style={{
        paddingLeft: "max(16px, env(safe-area-inset-left, 0px))",
        paddingRight: "max(16px, env(safe-area-inset-right, 0px))",
      }}
    >
      <Link href="/" className="self-start"><Logo /></Link>
      <main className="flex flex-col gap-4 rounded-[var(--radius-card)] bg-surface p-6 leading-relaxed shadow-[var(--shadow-card)] [&_h2]:mt-4 [&_h2]:text-xl [&_h2]:font-bold [&_ul]:list-disc [&_ul]:pl-6">
        {children}
      </main>
    </div>
  );
}
