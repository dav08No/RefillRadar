import Link from "next/link";
import { ResetForm } from "@/components/auth-forms";
import { t } from "@/lib/i18n/de-CH";

export const metadata = { title: t.auth.resetTitle };

export default function ResetPage() {
  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-2xl font-bold">{t.auth.resetTitle}</h1>
      <ResetForm />
      <Link href="/login" className="font-semibold text-accent">{t.auth.backToLogin}</Link>
    </div>
  );
}
