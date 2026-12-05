"use client";

import { useActionState, useState } from "react";
import { saveProduct, type FormState } from "@/app/(app)/produkte/actions";
import type { Product } from "@/lib/database.types";
import { t } from "@/lib/i18n/de-CH";
import { SubmitButton } from "./client";
import { ChoiceGroup, Field, Input, Notice, cx, inputClass } from "./ui";

type Mode = Product["tracking_mode"];

export function ProductForm({ product }: { product?: Product }) {
  const [state, action] = useActionState<FormState, FormData>(saveProduct, {});
  const [mode, setMode] = useState<Mode>(product?.tracking_mode ?? "daily");
  const e = state.errors ?? {};
  // Nach einem Fehler die eingegebenen Werte behalten
  const val = (k: string, fallback: string | number | null | undefined) => state.values?.[k] ?? String(fallback ?? "");
  const isNew = !product;

  return (
    <form action={action} className="flex flex-col gap-6" noValidate>
      {product && <input type="hidden" name="id" value={product.id} />}
      {state.message && <Notice tone="error">{state.message}</Notice>}

      <Field id="name" label={t.product.name} error={e.name}>
        <Input id="name" defaultValue={val("name", product?.name)} placeholder={t.product.namePlaceholder} error={e.name} required autoComplete="off" maxLength={120} />
      </Field>

      <ChoiceGroup
        name="category"
        legend={t.product.category}
        defaultValue={(state.values?.category as Product["category"]) ?? product?.category ?? "medication"}
        options={[
          { value: "medication", label: t.category.medication },
          { value: "catheter", label: t.category.catheter },
          { value: "care", label: t.category.care },
        ]}
      />

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1.5 font-semibold">{t.product.mode}</legend>
        {(["daily", "packages"] as const).map((m) => (
          <label
            key={m}
            className={cx(
              "flex min-h-14 cursor-pointer items-start gap-3 rounded-[var(--radius-control)] border-2 border-line bg-surface px-4 py-3",
              "has-[:checked]:border-accent has-[:checked]:bg-accent-soft",
            )}
          >
            <input
              type="radio"
              name="tracking_mode"
              value={m}
              checked={mode === m}
              onChange={() => setMode(m)}
              className="mt-1 h-5 w-5 shrink-0 accent-[var(--rr-accent)]"
            />
            <span className="flex flex-col">
              <span className="font-semibold">{t.mode[m]}</span>
              <span className="text-sm text-ink-2">{m === "daily" ? t.mode.dailyHint : t.mode.packagesHint}</span>
            </span>
          </label>
        ))}
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="unit" label={t.product.unit} error={e.unit}>
          <Input id="unit" defaultValue={val("unit", product?.unit ?? "Stück")} placeholder={t.product.unitPlaceholder} error={e.unit} maxLength={40} />
        </Field>
        <Field id="pack_size" label={t.product.packSize} error={e.pack_size}>
          <Input id="pack_size" inputMode="decimal" className={cx(inputClass, "num")} defaultValue={val("pack_size", product?.pack_size)} error={e.pack_size} />
        </Field>
      </div>

      {mode === "daily" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="daily_usage" label={t.product.dailyUsage} hint={t.product.dailyUsageHint} error={e.daily_usage}>
            <Input id="daily_usage" inputMode="decimal" defaultValue={val("daily_usage", product?.daily_usage)} error={e.daily_usage} hint={t.product.dailyUsageHint} />
          </Field>
          {isNew && (
            <Field id="stock" label={t.product.stock} error={e.stock}>
              <Input id="stock" inputMode="decimal" defaultValue={val("stock", "")} error={e.stock} />
            </Field>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="reorder_at_packs" label={t.product.reorderAt} hint={t.product.reorderAtHint} error={e.reorder_at_packs}>
            <Input id="reorder_at_packs" inputMode="numeric" defaultValue={val("reorder_at_packs", product?.reorder_at_packs ?? 1)} error={e.reorder_at_packs} hint={t.product.reorderAtHint} />
          </Field>
          {isNew && (
            <Field id="stock" label={t.product.stockPacks} error={e.stock}>
              <Input id="stock" inputMode="numeric" defaultValue={val("stock", "")} error={e.stock} />
            </Field>
          )}
        </div>
      )}

      <ChoiceGroup
        name="source_type"
        legend={t.product.source}
        defaultValue={(state.values?.source_type as Product["source_type"]) ?? product?.source_type ?? "pharmacy"}
        columns={2}
        options={[
          { value: "pharmacy", label: t.source.pharmacy },
          { value: "online", label: t.source.online },
        ]}
      />

      <Field id="source_name" label={t.product.sourceName} optional>
        <Input id="source_name" defaultValue={val("source_name", product?.source_name)} maxLength={120} />
      </Field>

      <Field id="shop_url" label={t.product.shopUrl} optional error={e.shop_url}>
        <Input id="shop_url" type="url" inputMode="url" placeholder="https://" defaultValue={val("shop_url", product?.shop_url)} error={e.shop_url} />
      </Field>

      <Field id="note" label={t.product.note} optional>
        <textarea id="note" name="note" rows={3} maxLength={2000} defaultValue={val("note", product?.note)} className={cx(inputClass, "py-3")} />
      </Field>

      <SubmitButton>{isNew ? t.product.create : t.product.save}</SubmitButton>
    </form>
  );
}
