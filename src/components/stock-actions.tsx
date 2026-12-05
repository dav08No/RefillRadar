"use client";

import { useActionState, useState } from "react";
import { recordStock, type FormState } from "@/app/(app)/produkte/actions";
import type { Product } from "@/lib/database.types";
import { t } from "@/lib/i18n/de-CH";
import { Stepper, SubmitButton } from "./client";
import { Card, Notice } from "./ui";

function useStockAction() {
  return useActionState<FormState, FormData>(recordStock, {});
}

function Feedback({ state }: { state: FormState }) {
  if (state.ok) return <Notice tone="success">{state.message}</Notice>;
  if (state.message || state.errors) return <Notice tone="error">{state.message ?? t.errors.number}</Notice>;
  return null;
}

/** «Packung geöffnet»: ein Tipp. Nur im Packungsmodus. */
function OpenedAction({ productId }: { productId: string }) {
  const [state, action] = useStockAction();
  return (
    <Card className="flex flex-col gap-3">
      <form action={action} className="flex flex-col gap-3">
        <input type="hidden" name="product_id" value={productId} />
        <input type="hidden" name="type" value="opened" />
        <input type="hidden" name="quantity" value="1" />
        <SubmitButton>{t.stock.opened}</SubmitButton>
        <p className="text-sm text-ink-2">{t.stock.openedHint}</p>
      </form>
      <div aria-live="polite"><Feedback state={state} /></div>
    </Card>
  );
}

function DeliveryAction({ productId }: { productId: string }) {
  const [state, action] = useStockAction();
  const [packs, setPacks] = useState(1);
  return (
    <Card className="flex flex-col gap-3">
      <h2 className="text-lg font-bold">{t.stock.delivery}</h2>
      <form action={action} className="flex flex-col gap-3">
        <input type="hidden" name="product_id" value={productId} />
        <input type="hidden" name="type" value="delivery" />
        <Stepper id="delivery-qty" name="quantity" label={t.stock.deliveryPacks} defaultValue={1} min={1} onValueChange={setPacks} />
        <SubmitButton>{t.stock.deliverySave(Number.isFinite(packs) ? packs : 1)}</SubmitButton>
      </form>
      <div aria-live="polite"><Feedback state={state} /></div>
    </Card>
  );
}

function CountAction({ productId, current, label }: { productId: string; current: number; label: string }) {
  const [state, action] = useStockAction();
  return (
    <Card className="flex flex-col gap-3">
      <h2 className="text-lg font-bold">{t.stock.count}</h2>
      <p className="text-sm text-ink-2">{t.stock.countHint}</p>
      <form action={action} className="flex flex-col gap-3">
        <input type="hidden" name="product_id" value={productId} />
        <input type="hidden" name="type" value="count" />
        <Stepper id="count-qty" name="quantity" label={label} defaultValue={Math.round(current)} />
        <SubmitButton variant="secondary">{t.stock.countSave}</SubmitButton>
      </form>
      <div aria-live="polite"><Feedback state={state} /></div>
    </Card>
  );
}

export function StockActions({ product, current }: { product: Product; current: number }) {
  const isPackages = product.tracking_mode === "packages";
  return (
    <div className="flex flex-col gap-4">
      {isPackages && <OpenedAction productId={product.id} />}
      <DeliveryAction productId={product.id} />
      <CountAction
        productId={product.id}
        current={current}
        label={isPackages ? t.product.stockPacks : `${t.product.stock.replace(" (Einheiten)", "")} (${product.unit})`}
      />
    </div>
  );
}
