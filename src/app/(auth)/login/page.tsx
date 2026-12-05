import { LoginForm } from "@/components/auth-forms";
import { Notice } from "@/components/ui";
import { signupAllowed } from "@/lib/env";
import { t } from "@/lib/i18n/de-CH";

export const metadata = { title: t.auth.loginTitle };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { konto, fehler, bestaetigt } = await searchParams;
  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-2xl font-bold">{t.auth.loginTitle}</h1>
      {konto === "geloescht" && <Notice tone="success">Dein Konto und alle Daten sind gelöscht.</Notice>}
      {bestaetigt && <Notice tone="success">{t.auth.confirmed}</Notice>}
      {fehler === "link" && <Notice tone="error">{t.auth.linkInvalid}</Notice>}
      <LoginForm allowSignup={signupAllowed()} />
    </div>
  );
}
