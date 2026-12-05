"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { t } from "@/lib/i18n/de-CH";

export type FormState = {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string>;
  /** Eingaben zurückgeben, damit das Formular nach einem Fehler nicht leer ist */
  values?: Record<string, string>;
};

function formValues(formData: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of formData.entries()) if (typeof v === "string" && !k.startsWith("$")) out[k] = v;
  return out;
}

const num = (opts: { positive?: boolean; int?: boolean } = {}) =>
  z.preprocess(
    (v) => (typeof v === "string" ? v.trim().replace(",", ".").replace(/[’']/g, "") : v),
    z
      .string()
      .min(1, t.errors.required)
      .transform(Number)
      .pipe(
        z
          .number({ error: t.errors.number })
          .finite(t.errors.number)
          .refine((n) => (opts.positive ? n > 0 : n >= 0), opts.positive ? t.errors.positive : t.errors.notNegative)
          .refine((n) => !opts.int || Number.isInteger(n), t.errors.number),
      ),
  );

/** Leeres Feld = nicht angegeben */
const optionalNum = (opts: { positive?: boolean; int?: boolean } = {}) =>
  z.preprocess((v) => (typeof v === "string" && v.trim() === "" ? undefined : v), num(opts).optional());

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((s) => (s === "" ? null : s));

const productSchema = z
  .object({
    name: z.string().trim().min(1, t.errors.required).max(120),
    category: z.enum(["medication", "catheter", "care"]),
    tracking_mode: z.enum(["daily", "packages"]),
    // Details (optional)
    unit: optionalText(40),
    pack_size: optionalNum({ positive: true }),
    daily_usage: optionalNum(),
    reorder_at_packs: optionalNum({ int: true }),
    stock: optionalNum(),
    source_type: z.preprocess((v) => (v === "" ? undefined : v), z.enum(["pharmacy", "online"]).optional()),
    source_name: optionalText(120),
    shop_url: optionalText(500).refine((u) => u === null || /^https?:\/\/\S+$/i.test(u), t.errors.url),
    note: optionalText(2000),
  })
  .superRefine((v, ctx) => {
    if (v.tracking_mode === "daily") {
      // Tagesmodus braucht Verbrauch und Packungsgrösse (für «+ 1 Packung»)
      if (v.daily_usage === undefined)
        ctx.addIssue({ code: "custom", path: ["daily_usage"], message: t.errors.required });
      if (v.pack_size === undefined)
        ctx.addIssue({ code: "custom", path: ["pack_size"], message: t.errors.required });
    }
  });

function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}

function readForm(formData: FormData) {
  const get = (k: string) => {
    const v = formData.get(k);
    return typeof v === "string" ? v : undefined;
  };
  const mode = get("tracking_mode");
  return {
    name: get("name") ?? "",
    category: get("category"),
    tracking_mode: mode,
    unit: get("unit") ?? "",
    pack_size: get("pack_size"),
    daily_usage: mode === "daily" ? get("daily_usage") : undefined,
    reorder_at_packs: mode === "packages" ? get("reorder_at_packs") : undefined,
    stock: get("stock"),
    source_type: get("source_type"),
    source_name: get("source_name") ?? "",
    shop_url: get("shop_url") ?? "",
    note: get("note") ?? "",
  };
}

export async function saveProduct(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase, userId } = await requireUser();
  const id = formData.get("id");
  const parsed = productSchema.safeParse(readForm(formData));
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values: formValues(formData) };
  const v = parsed.data;

  const fields = {
    name: v.name,
    category: v.category,
    tracking_mode: v.tracking_mode,
    unit: v.unit ?? "Stück",
    pack_size: v.pack_size ?? 1,
    daily_usage: v.tracking_mode === "daily" ? (v.daily_usage ?? 0) : 0,
    reorder_at_packs: v.tracking_mode === "packages" ? (v.reorder_at_packs ?? 1) : 1,
    source_type: v.source_type ?? null,
    source_name: v.source_name,
    shop_url: v.shop_url,
    note: v.note,
  };

  let productId: string;
  if (typeof id === "string" && id) {
    const { error } = await supabase.from("products").update(fields).eq("id", id);
    if (error) return { message: t.errors.generic, values: formValues(formData) };
    productId = id;
  } else {
    if (v.stock === undefined) return { errors: { stock: t.errors.required }, values: formValues(formData) };
    const { data, error } = await supabase
      .from("products")
      .insert({ ...fields, user_id: userId, counted_stock: v.stock, counted_at: new Date().toISOString() })
      .select("id")
      .single();
    if (error || !data) return { message: t.errors.generic, values: formValues(formData) };
    productId = data.id;
    await supabase.from("stock_events").insert({
      user_id: userId,
      product_id: productId,
      type: "created",
      quantity: v.stock,
      stock_after: v.stock,
    });
  }

  revalidatePath("/", "layout");
  redirect(`/produkte/${productId}`);
}

const stockSchema = z.object({
  product_id: z.uuid(),
  type: z.enum(["count", "delivery", "opened"]),
  quantity: num(),
});

export async function recordStock(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase } = await requireUser();
  const parsed = stockSchema.safeParse({
    product_id: formData.get("product_id"),
    type: formData.get("type"),
    quantity: formData.get("quantity") ?? "1",
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };

  const { error } = await supabase.rpc("record_stock", {
    p_product_id: parsed.data.product_id,
    p_type: parsed.data.type,
    p_quantity: parsed.data.quantity,
  });
  if (error) return { message: t.errors.generic };

  revalidatePath("/", "layout");
  return { ok: true, message: t.stock.saved };
}

export async function deleteProduct(formData: FormData) {
  const { supabase } = await requireUser();
  const id = z.uuid().safeParse(formData.get("id"));
  if (id.success) await supabase.from("products").delete().eq("id", id.data);
  revalidatePath("/", "layout");
  redirect("/");
}
