import "server-only";
import { sendNotification, setVapidDetails } from "web-push";

export type PushTarget = { endpoint: string; p256dh: string; auth: string };
export type PushPayload = { title: string; body: string; url: string; tag: string };

let configured = false;
function configure() {
  if (configured) return true;
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv) return false;
  setVapidDetails(process.env.VAPID_SUBJECT ?? "mailto:admin@example.com", pub, priv);
  configured = true;
  return true;
}

/**
 * Sendet an alle Geräte. Gibt die Endpunkte zurück, die nicht mehr gültig sind
 * (404/410) und gelöscht werden sollen.
 */
export async function sendPush(targets: PushTarget[], payload: PushPayload) {
  if (!configure() || targets.length === 0) return { sent: 0, expired: [] as string[] };
  const expired: string[] = [];
  let sent = 0;
  await Promise.all(
    targets.map(async (s) => {
      try {
        await sendNotification(
          { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          JSON.stringify(payload),
          { TTL: 60 * 60 * 24, urgency: "normal" },
        );
        sent++;
      } catch (err) {
        const status = (err as { statusCode?: number }).statusCode;
        if (status === 404 || status === 410) expired.push(s.endpoint);
        // Bewusst ohne Details loggen (Endpunkte sind personenbezogen)
        else console.error("push_failed", status ?? "unknown");
      }
    }),
  );
  return { sent, expired };
}
