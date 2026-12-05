"use client";

import { useActionState, useState } from "react";
import { saveProduct, type FormState } from "@/app/(app)/produkte/actions";
import type { Product } from "@/lib/database.types";
import { t } from "@/lib/i18n/de-CH";
import { SubmitButton } from "./client";
import { Card, Field, Input, Notice, cx, inputClass } from "./ui";

type Mode = Product["tracking_mode"];

const DETAIL_FIELDS = [
  "unit",
  "reorder_at_packs",
  "source_type",
  "source_name",
  "shop_url",
  "note",
];

/** Grosse Auswahl-Kacheln als Radiogruppe. */
function Tiles<V extends string>({
  name,
  legend,
  options,
  value,
  defaultValue,
  onChange,
  columns,
}: {
  name: string;
  legend: string;
  options: Array<{ value: V; label: string; hint?: string }>;
  value?: V;
  defaultValue?: V;
  onChange?: (v: V) => void;
  columns: string;
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1.5 font-semibold">{legend}</legend>
      <div className={cx("grid gap-2", columns)}>
        {options.map((o) => (
          <label
            key={o.value}
            className={cx(
              "flex min-h-14 cursor-pointer items-start gap-3 rounded-[var(--radius-control)] border-2 border-line bg-surface px-4 py-3 transition-colors",
              "hover:border-ink-2/40 has-[:checked]:border-accent has-[:checked]:bg-accent-soft",
              "has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent",
            )}
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              {...(value !== undefined
                ? {
                    checked: value === o.value,
                    onChange: () => onChange?.(o.value),
                  }
                : { defaultChecked: defaultValue === o.value })}
              className="mt-1 h-5 w-5 shrink-0 accent-[var(--rr-accent)]"
            />
            <span className="flex min-w-0 flex-col">
              <span className="font-semibold">{o.label}</span>
              {o.hint && <span className="text-sm text-ink-2">{o.hint}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function ProductForm({ product }: { product?: Product }) {
  const [state, action] = useActionState<FormState, FormData>(saveProduct, {});
  const [mode, setMode] = useState<Mode>(
    (state.values?.tracking_mode as Mode) ?? product?.tracking_mode ?? "daily",
  );
  const e = state.errors ?? {};
  const isNew = !product;
  // Nach einem Fehler die eingegebenen Werte behalten
  const val = (k: string, fallback: string | number | null | undefined) =>
    state.values?.[k] ?? String(fallback ?? "");

  // Details offen, wenn dort schon etwas steht oder ein Fehler drin ist
  const hasDetailData =
    !!product &&
    (product.unit !== "Stück" ||
      product.reorder_at_packs !== 1 ||
      !!product.source_type ||
      !!product.source_name ||
      !!product.shop_url ||
      !!product.note);
  const detailsOpen =
    hasDetailData ||
    DETAIL_FIELDS.some((f) => e[f]) ||
    (mode === "packages" && !!e.pack_size);

  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      {product && <input type="hidden" name="id" value={product.id} />}
      {state.message && <Notice tone="error">{state.message}</Notice>}

      <Card className="flex flex-col gap-6">
        <Field id="name" label={t.product.name} error={e.name}>
          <Input
            id="name"
            defaultValue={val("name", product?.name)}
            placeholder={t.product.namePlaceholder}
            error={e.name}
            required
            autoComplete="off"
            maxLength={120}
          />
        </Field>

        <Tiles
          name="category"
          legend={t.product.category}
          defaultValue={
            (state.values?.category as Product["category"]) ??
            product?.category ??
            "medication"
          }
          columns="grid-cols-1 sm:grid-cols-3"
          options={[
            { value: "medication", label: t.category.medication },
            { value: "catheter", label: t.category.catheter },
            { value: "care", label: t.category.care },
          ]}
        />

        <Tiles
          name="tracking_mode"
          legend={t.product.mode}
          value={mode}
          onChange={setMode}
          columns="grid-cols-1 sm:grid-cols-2"
          options={[
            { value: "daily", label: t.mode.daily, hint: t.mode.dailyHint },
            {
              value: "packages",
              label: t.mode.packages,
              hint: t.mode.packagesHint,
            },
          ]}
        />

        {mode === "daily" ? (
          <div className="grid gap-4 sm:grid-cols-3">
            <Field
              id="daily_usage"
              label={t.product.dailyUsage}
              hint={t.product.dailyUsageHint}
              error={e.daily_usage}
            >
              <Input
                id="daily_usage"
                inputMode="decimal"
                className={cx(inputClass, "num")}
                defaultValue={val("daily_usage", product?.daily_usage)}
                error={e.daily_usage}
                hint={t.product.dailyUsageHint}
              />
            </Field>
            <Field
              id="pack_size"
              label={t.product.packSize}
              hint={t.product.packSizeHint}
              error={e.pack_size}
            >
              <Input
                id="pack_size"
                inputMode="decimal"
                className={cx(inputClass, "num")}
                defaultValue={val("pack_size", product?.pack_size)}
                error={e.pack_size}
                hint={t.product.packSizeHint}
              />
            </Field>
            {isNew && (
              <Field
                id="stock"
                label={t.product.stockNow}
                hint={t.product.stockNowHint}
                error={e.stock}
              >
                <Input
                  id="stock"
                  inputMode="decimal"
                  className={cx(inputClass, "num")}
                  defaultValue={val("stock", "")}
                  error={e.stock}
                  hint={t.product.stockNowHint}
                />
              </Field>
            )}
          </div>
        ) : (
          isNew && (
            <div className="grid gap-4 sm:grid-cols-3">
              <Field id="stock" label={t.product.stockPacks} error={e.stock}>
                <Input
                  id="stock"
                  inputMode="numeric"
                  className={cx(inputClass, "num")}
                  defaultValue={val("stock", "")}
                  error={e.stock}
                />
              </Field>
            </div>
          )
        )}
      </Card>

      <details
        open={detailsOpen}
        className="rounded-[var(--radius-card)] bg-surface shadow-[var(--shadow-card)]"
      >
        <summary className="flex min-h-16 cursor-pointer items-center gap-3 rounded-[var(--radius-card)] px-5 py-4 hover:bg-surface-2/50">
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-lg font-bold">
              {t.product.details}{" "}
              <span className="font-normal text-ink-2">
                ({t.product.optional})
              </span>
            </span>
            <span className="text-sm text-ink-2">{t.product.detailsHint}</span>
          </span>
          <svg
            viewBox="0 0 24 24"
            className="rr-chevron h-6 w-6 shrink-0 text-ink-2 transition-transform"
            aria-hidden="true"
          >
            <path
              d="m6 9 6 6 6-6"
              stroke="currentColor"
              strokeWidth="2.5"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </summary>

        <div className="flex flex-col gap-6 border-t border-line px-5 pb-6 pt-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              id="unit"
              label={t.product.unit}
              hint={t.product.unitHint}
              error={e.unit}
            >
              <Input
                id="unit"
                defaultValue={val(
                  "unit",
                  product && product.unit !== "Stück" ? product.unit : "",
                )}
                placeholder="Stück"
                error={e.unit}
                hint={t.product.unitHint}
                maxLength={40}
              />
            </Field>
            {mode === "packages" && (
              <Field
                id="reorder_at_packs"
                label={t.product.reorderAt}
                hint={t.product.reorderAtHint}
                error={e.reorder_at_packs}
              >
                <Input
                  id="reorder_at_packs"
                  inputMode="numeric"
                  className={cx(inputClass, "num")}
                  placeholder="1"
                  defaultValue={val(
                    "reorder_at_packs",
                    product && product.reorder_at_packs !== 1
                      ? product.reorder_at_packs
                      : "",
                  )}
                  error={e.reorder_at_packs}
                  hint={t.product.reorderAtHint}
                />
              </Field>
            )}
            {mode === "packages" && (
              <Field
                id="pack_size"
                label={t.product.packSize}
                hint={t.product.packSizeHintPackages}
                error={e.pack_size}
              >
                <Input
                  id="pack_size"
                  inputMode="decimal"
                  className={cx(inputClass, "num")}
                  placeholder="1"
                  defaultValue={val(
                    "pack_size",
                    product && product.pack_size !== 1 ? product.pack_size : "",
                  )}
                  error={e.pack_size}
                  hint={t.product.packSizeHintPackages}
                />
              </Field>
            )}
          </div>

          <Tiles
            name="source_type"
            legend={t.product.source}
            defaultValue={
              (state.values?.source_type as Product["source_type"] | "") ??
              product?.source_type ??
              ""
            }
            columns="grid-cols-1 sm:grid-cols-3"
            options={[
              { value: "" as const, label: t.product.noSource },
              { value: "pharmacy" as const, label: t.source.pharmacy },
              { value: "online" as const, label: t.source.online },
            ]}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="source_name" label={t.product.sourceName}>
              <Input
                id="source_name"
                defaultValue={val("source_name", product?.source_name)}
                maxLength={120}
              />
            </Field>
            <Field id="shop_url" label={t.product.shopUrl} error={e.shop_url}>
              <Input
                id="shop_url"
                type="url"
                inputMode="url"
                placeholder="https://"
                defaultValue={val("shop_url", product?.shop_url)}
                error={e.shop_url}
              />
            </Field>
          </div>

          <Field id="note" label={t.product.note}>
            <textarea
              id="note"
              name="note"
              rows={3}
              maxLength={2000}
              defaultValue={val("note", product?.note)}
              className={cx(inputClass, "py-3")}
            />
          </Field>
        </div>
      </details>

      <div className="sm:max-w-xs">
        <SubmitButton>{isNew ? t.product.create : t.product.save}</SubmitButton>
      </div>
    </form>
  );
}
