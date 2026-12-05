import "server-only";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Lädt ein Produkt des angemeldeten Nutzers (RLS) oder zeigt 404. */
export async function getProductOr404(id: string) {
  if (!UUID.test(id)) notFound();
  const { supabase } = await requireUser();
  const { data } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  return { supabase, product: data };
}
