import { NewPasswordForm } from "@/components/auth-forms";
import { Card, PageHeader } from "@/components/ui";
import { t } from "@/lib/i18n/de-CH";

export const metadata = { title: t.auth.newPasswordTitle };

export default function NewPasswordPage() {
  return (
    <>
      <PageHeader title={t.auth.newPasswordTitle} back="/einstellungen" />
      <Card>
        <NewPasswordForm />
      </Card>
    </>
  );
}
