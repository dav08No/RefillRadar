import Link from "next/link";
import { ConfirmAction } from "@/components/client";
import { PushManager } from "@/components/push-manager";
import { SettingsForm } from "@/components/settings-form";
import {
  Button,
  Card,
  Field,
  Notice,
  PageHeader,
  buttonClass,
  inputClass,
} from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { publicEnv } from "@/lib/env";
import { t } from "@/lib/i18n/de-CH";
import { deleteAccount, signOut } from "./actions";

export const metadata = { title: t.settings.title };

export default async function SettingsPage({
  searchParams,
}: PageProps<"/einstellungen">) {
  const { supabase, userId, email } = await requireUser();
  const { fehler } = await searchParams;
  const { data: settings } = await supabase
    .from("user_settings")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  return (
    <div className="flex flex-col gap-4 pb-4">
      <PageHeader title={t.settings.title} />
      {fehler && <Notice tone="error">{t.errors.generic}</Notice>}

      <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
        <Card className="flex flex-col gap-4" aria-labelledby="h-notify">
          <h2 id="h-notify" className="text-lg font-bold">
            {t.settings.notifications}
          </h2>
          <p className="text-ink-2">{t.settings.notificationsText}</p>
          <PushManager vapidKey={publicEnv.vapidPublicKey} />
          <hr className="border-line" />
          {settings ? (
            <SettingsForm settings={settings} />
          ) : (
            <Notice tone="error">{t.errors.generic}</Notice>
          )}
        </Card>

        <div className="flex flex-col gap-4">
          <Card className="flex flex-col gap-3" aria-labelledby="h-account">
            <h2 id="h-account" className="text-lg font-bold">
              {t.settings.account}
            </h2>
            <p>
              <span className="text-ink-2">{t.settings.loggedInAs}</span>{" "}
              <strong className="break-all">{email}</strong>
            </p>
            <Link href="/passwort-neu" className={buttonClass("secondary")}>
              {t.settings.changePassword}
            </Link>
            <form action={signOut}>
              <Button variant="secondary">{t.settings.logout}</Button>
            </form>
          </Card>

          <Card className="flex flex-col gap-3" aria-labelledby="h-privacy">
            <h2 id="h-privacy" className="text-lg font-bold">
              {t.settings.privacy}
            </h2>
            <a href="/api/export" className={buttonClass("secondary")} download>
              {t.settings.export}
            </a>
            <p className="text-sm text-ink-2">{t.settings.deleteAccountText}</p>
            <ConfirmAction
              trigger={t.settings.deleteAccount}
              question={t.settings.deleteAccountText}
              confirmLabel={t.settings.deleteAccountYes}
              action={deleteAccount}
              extra={
                <Field
                  id="confirm"
                  label={t.settings.deleteAccountConfirmLabel}
                >
                  <input
                    id="confirm"
                    name="confirm"
                    className={inputClass}
                    autoComplete="off"
                    autoCapitalize="characters"
                    required
                  />
                </Field>
              }
            />
            <p className="flex gap-4 text-sm">
              <Link href="/datenschutz" className="underline">
                {t.legal.privacy}
              </Link>
              <Link href="/impressum" className="underline">
                {t.legal.imprint}
              </Link>
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
