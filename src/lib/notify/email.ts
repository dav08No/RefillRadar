import "server-only";
import { Resend } from "resend";
import { t } from "@/lib/i18n/de-CH";

/** Neutrale E-Mail: nie Produktnamen oder Mengen. */
export async function sendLowStockEmail(to: string, count: number, appUrl: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const resend = new Resend(key);
  const body = t.notify.body(count);
  const { error } = await resend.emails.send({
    from: process.env.EMAIL_FROM ?? "RefillRadar <onboarding@resend.dev>",
    to,
    subject: t.notify.emailSubject,
    text: `${body}\n\n${appUrl}\n\nDiese Nachricht enthält absichtlich keine Details. Du kannst E-Mails in den Einstellungen der App abschalten.`,
    html: `<!doctype html><html lang="de-CH"><body style="margin:0;padding:24px;background:#eef2f1;font-family:system-ui,sans-serif;color:#10201d">
<div style="max-width:480px;margin:0 auto;background:#fff;border-radius:16px;padding:24px">
<p style="font-size:20px;font-weight:700;margin:0 0 12px">${body}</p>
<p style="margin:0 0 20px;color:#485955">Diese Nachricht enthält absichtlich keine Details.</p>
<a href="${appUrl}" style="display:inline-block;background:#0d5c66;color:#fff;text-decoration:none;font-weight:700;padding:14px 20px;border-radius:12px">RefillRadar öffnen</a>
<p style="margin:20px 0 0;font-size:13px;color:#485955">E-Mails kannst du in den Einstellungen der App abschalten.</p>
</div></body></html>`,
  });
  if (error) console.error("email_failed", error.name);
  return !error;
}
