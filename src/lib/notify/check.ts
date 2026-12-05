import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { publicEnv } from "@/lib/env";
import { t } from "@/lib/i18n/de-CH";
import { productsToAlert } from "@/lib/stock";
import { sendLowStockEmail } from "./email";
import { sendPush } from "./push";

export type CheckResult = { users: number; products: number; pushes: number; emails: number };

/**
 * Täglicher Check. Idempotent: Produkte werden zuerst «beansprucht»
 * (alert_sent_at gesetzt, nur wenn noch null), dann wird benachrichtigt.
 * Pro Produkt kommt so nur eine Warnung, bis der Bestand wieder aufgefüllt ist.
 * Logs enthalten nur Zahlen.
 */
export async function runDailyCheck(now = new Date()): Promise<CheckResult> {
  const db = createAdminClient();
  const result: CheckResult = { users: 0, products: 0, pushes: 0, emails: 0 };

  const { data: candidates, error } = await db
    .from("products")
    .select("id, user_id, tracking_mode, counted_stock, counted_at, daily_usage, reorder_at_packs, pack_size, alert_sent_at, archived")
    .eq("archived", false)
    .is("alert_sent_at", null);
  if (error) throw new Error("check_load_failed");

  const byUser = new Map<string, string[]>();
  for (const p of productsToAlert(candidates ?? [], now)) {
    byUser.set(p.user_id, [...(byUser.get(p.user_id) ?? []), p.id]);
  }

  for (const [userId, ids] of byUser) {
    const { data: claimed } = await db
      .from("products")
      .update({ alert_sent_at: now.toISOString() })
      .in("id", ids)
      .is("alert_sent_at", null)
      .select("id");
    const count = claimed?.length ?? 0;
    if (count === 0) continue;
    result.users++;
    result.products += count;

    const [{ data: settings }, { data: subs }] = await Promise.all([
      db.from("user_settings").select("push_enabled, email_enabled, notify_email").eq("user_id", userId).maybeSingle(),
      db.from("push_subscriptions").select("endpoint, p256dh, auth").eq("user_id", userId),
    ]);

    if (settings?.push_enabled !== false && subs?.length) {
      const { sent, expired } = await sendPush(subs, {
        title: t.notify.title,
        body: t.notify.body(count),
        url: "/",
        tag: "refillradar-low",
      });
      result.pushes += sent;
      if (expired.length) await db.from("push_subscriptions").delete().in("endpoint", expired);
    }

    if (settings?.email_enabled && settings.notify_email) {
      if (await sendLowStockEmail(settings.notify_email, count, publicEnv.siteUrl)) result.emails++;
    }
  }

  console.info("daily_check", JSON.stringify(result));
  return result;
}
