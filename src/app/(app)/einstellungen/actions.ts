"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { t } from "@/lib/i18n/de-CH";
import { sendPush } from "@/lib/notify/push";
import { createAdminClient } from "@/lib/supabase/admin";
import type { FormState } from "../produkte/actions";

export async function saveSettings(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase, userId } = await requireUser();
  const email = String(formData.get("notify_email") ?? "").trim();
  const emailEnabled = formData.get("email_enabled") === "on";
  const values = { notify_email: email };
  if (email && !z.email().safeParse(email).success) return { errors: { notify_email: t.errors.email }, values };
  if (emailEnabled && !email) return { errors: { notify_email: t.errors.email }, values };

  const { error } = await supabase
    .from("user_settings")
    .update({
      push_enabled: formData.get("push_enabled") === "on",
      email_enabled: emailEnabled,
      notify_email: email || null,
    })
    .eq("user_id", userId);
  if (error) return { message: t.errors.generic };
  revalidatePath("/einstellungen");
  return { ok: true, message: t.stock.saved };
}

const subSchema = z.object({
  endpoint: z.url().startsWith("https://"),
  keys: z.object({ p256dh: z.string().min(10).max(200), auth: z.string().min(10).max(100) }),
});

export async function savePushSubscription(sub: unknown) {
  const { supabase, userId } = await requireUser();
  const parsed = subSchema.safeParse(sub);
  if (!parsed.success) return { ok: false };
  const { endpoint, keys } = parsed.data;
  // Gleicher Endpunkt (z.B. nach Neu-Anmeldung) wird dem aktuellen Nutzer zugeordnet
  await supabase.from("push_subscriptions").delete().eq("endpoint", endpoint);
  const { error } = await supabase
    .from("push_subscriptions")
    .insert({ user_id: userId, endpoint, p256dh: keys.p256dh, auth: keys.auth });
  return { ok: !error };
}

export async function removePushSubscription(endpoint: string) {
  const { supabase } = await requireUser();
  await supabase.from("push_subscriptions").delete().eq("endpoint", endpoint);
  return { ok: true };
}

export async function sendTestPush() {
  const { supabase } = await requireUser();
  const { data: subs } = await supabase.from("push_subscriptions").select("endpoint, p256dh, auth");
  const { sent, expired } = await sendPush(subs ?? [], {
    title: t.notify.title,
    body: t.notify.testBody,
    url: "/einstellungen",
    tag: "refillradar-test",
  });
  if (expired.length) await supabase.from("push_subscriptions").delete().in("endpoint", expired);
  return { ok: sent > 0 };
}

export async function signOut() {
  const { supabase } = await requireUser();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function deleteAccount(formData: FormData) {
  const { supabase, userId } = await requireUser();
  if (formData.get("confirm") !== "LÖSCHEN") redirect("/einstellungen?fehler=bestaetigung");
  // Alle Tabellen hängen per ON DELETE CASCADE an auth.users
  const { error } = await createAdminClient().auth.admin.deleteUser(userId);
  if (error) redirect("/einstellungen?fehler=loeschen");
  await supabase.auth.signOut();
  redirect("/login?konto=geloescht");
}
