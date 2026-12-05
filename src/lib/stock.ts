// Bestandslogik. Muss zu compute_stock / compute_is_low in der Datenbank passen
// (supabase/migrations/*_init.sql). Reine Funktionen, ohne Seiteneffekte.

import type { Product } from "./database.types";

export const LOW_DAYS = 7; // <= 7 Tage: knapp (rot)
export const WARN_DAYS = 14; // 8..14 Tage: gelb

const DAY_MS = 86_400_000;

export type Status = "low" | "warn" | "ok" | "idle";

export type StockInput = Pick<
  Product,
  "tracking_mode" | "counted_stock" | "counted_at" | "daily_usage" | "reorder_at_packs" | "pack_size"
>;

export type StockView = {
  /** daily: Einheiten, packages: geschlossene Packungen */
  current: number;
  /** Volle Tage Reichweite. null = kein fester Verbrauch */
  daysLeft: number | null;
  /** Voraussichtliches Leer-Datum. null = nicht berechenbar */
  emptyDate: Date | null;
  status: Status;
  isLow: boolean;
  /** Packungen (gerundet auf eine Stelle), nur für daily */
  packs: number | null;
};

export function currentStock(p: StockInput, now: Date = new Date()): number {
  if (p.tracking_mode === "packages") return Number(p.counted_stock);
  const elapsedDays = (now.getTime() - new Date(p.counted_at).getTime()) / DAY_MS;
  return Math.max(0, Number(p.counted_stock) - Number(p.daily_usage) * Math.max(0, elapsedDays));
}

export function statusForDays(days: number): Status {
  if (days <= LOW_DAYS) return "low";
  if (days <= WARN_DAYS) return "warn";
  return "ok";
}

export function statusForPacks(closedPacks: number, reorderAt: number): Status {
  if (closedPacks <= reorderAt) return "low";
  if (closedPacks <= reorderAt + 1) return "warn";
  return "ok";
}

export function stockView(p: StockInput, now: Date = new Date()): StockView {
  const current = currentStock(p, now);

  if (p.tracking_mode === "packages") {
    const status = statusForPacks(current, p.reorder_at_packs);
    return { current, daysLeft: null, emptyDate: null, status, isLow: status === "low", packs: null };
  }

  const packs = Math.floor((current / Number(p.pack_size)) * 10) / 10;
  const usage = Number(p.daily_usage);
  if (usage <= 0) {
    return { current, daysLeft: null, emptyDate: null, status: "idle", isLow: false, packs };
  }

  const exactDays = current / usage;
  const daysLeft = Math.floor(exactDays);
  const emptyDate = new Date(now.getTime() + exactDays * DAY_MS);
  const status = statusForDays(daysLeft);
  return { current, daysLeft, emptyDate, status, isLow: status === "low", packs };
}

const STATUS_ORDER: Record<Status, number> = { low: 0, warn: 1, ok: 2, idle: 3 };

/** Knappe zuoberst, dann nach Reichweite, dann alphabetisch. */
export function sortByUrgency<T extends StockInput & { name: string }>(
  products: T[],
  now: Date = new Date(),
): Array<T & { view: StockView }> {
  return products
    .map((p) => ({ ...p, view: stockView(p, now) }))
    .sort((a, b) => {
      const s = STATUS_ORDER[a.view.status] - STATUS_ORDER[b.view.status];
      if (s !== 0) return s;
      const da = a.view.daysLeft ?? Number.POSITIVE_INFINITY;
      const db = b.view.daysLeft ?? Number.POSITIVE_INFINITY;
      if (da !== db) return da - db;
      return a.name.localeCompare(b.name, "de-CH");
    });
}

/** Produkte, für die der tägliche Check jetzt eine Warnung senden soll. */
export function productsToAlert<T extends StockInput & { alert_sent_at: string | null; archived: boolean }>(
  products: T[],
  now: Date = new Date(),
): T[] {
  return products.filter((p) => !p.archived && p.alert_sent_at === null && stockView(p, now).isLow);
}
