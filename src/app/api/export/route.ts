import { requireUser } from "@/lib/auth";

/** Datenexport (nDSG/DSGVO): alle eigenen Daten als JSON. */
export async function GET() {
  const { supabase, userId, email } = await requireUser();
  const [products, events, settings] = await Promise.all([
    supabase.from("products").select("*").order("created_at"),
    supabase.from("stock_events").select("*").order("created_at"),
    supabase.from("user_settings").select("push_enabled, email_enabled, notify_email, timezone").maybeSingle(),
  ]);
  if (products.error || events.error) return new Response("Fehler", { status: 500 });

  const body = JSON.stringify(
    {
      exported_at: new Date().toISOString(),
      account: { id: userId, email },
      settings: settings.data,
      products: products.data,
      stock_events: events.data,
    },
    null,
    2,
  );
  const date = new Date().toISOString().slice(0, 10);
  return new Response(body, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="refillradar-export-${date}.json"`,
      "Cache-Control": "private, no-store",
    },
  });
}
