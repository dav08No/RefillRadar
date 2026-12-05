import Link from "next/link";
import { connection } from "next/server";
import { SignupForm } from "@/components/auth-forms";
import { Notice } from "@/components/ui";
import { signupAllowed } from "@/lib/env";
import { t } from "@/lib/i18n/de-CH";

export const metadata = { title: t.auth.registerTitle };

export default async function SignupPage() {
  await connection(); // Schalter ALLOW_SIGNUP zur Laufzeit lesen
  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-2xl font-bold">{t.auth.registerTitle}</h1>
      {signupAllowed() ? <SignupForm /> : <Notice>{t.errors.signupClosed}</Notice>}
      <Link href="/login" className="font-semibold text-accent">{t.auth.backToLogin}</Link>
    </div>
  );
}
