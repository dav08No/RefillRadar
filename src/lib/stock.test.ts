import { describe, expect, it } from "vitest";
import { currentStock, productsToAlert, sortByUrgency, stockView, type StockInput } from "./stock";

const NOW = new Date("2026-12-05T12:00:00Z");
const daysAgo = (d: number) => new Date(NOW.getTime() - d * 86_400_000).toISOString();

const daily = (over: Partial<StockInput> = {}): StockInput => ({
  tracking_mode: "daily",
  counted_stock: 60,
  counted_at: daysAgo(0),
  daily_usage: 6,
  reorder_at_packs: 1,
  pack_size: 30,
  ...over,
});

describe("currentStock", () => {
  it("zieht den Tagesverbrauch seit der letzten Zählung ab", () => {
    expect(currentStock(daily({ counted_at: daysAgo(2) }), NOW)).toBe(48);
  });
  it("rechnet anteilige Tage", () => {
    expect(currentStock(daily({ counted_at: daysAgo(0.5) }), NOW)).toBe(57);
  });
  it("fällt nie unter 0", () => {
    expect(currentStock(daily({ counted_at: daysAgo(100) }), NOW)).toBe(0);
  });
  it("ignoriert Zählungen in der Zukunft (Uhrzeit-Abweichung)", () => {
    expect(currentStock(daily({ counted_at: daysAgo(-1) }), NOW)).toBe(60);
  });
  it("Packungsmodus ändert sich nicht mit der Zeit", () => {
    expect(currentStock(daily({ tracking_mode: "packages", counted_stock: 3, counted_at: daysAgo(30) }), NOW)).toBe(3);
  });
});

describe("stockView: Ampel im Tagesmodus", () => {
  it.each([
    [90, "ok", 15],
    [84, "warn", 14],
    [48, "warn", 8],
    [47.9, "low", 7],
    [42, "low", 7],
    [0, "low", 0],
  ])("Bestand %d bei 6/Tag -> %s (%d Tage)", (stock, status, days) => {
    const v = stockView(daily({ counted_stock: stock }), NOW);
    expect(v.status).toBe(status);
    expect(v.daysLeft).toBe(days);
    expect(v.isLow).toBe(status === "low");
  });

  it("berechnet das Leer-Datum", () => {
    const v = stockView(daily({ counted_stock: 60 }), NOW);
    expect(v.emptyDate?.toISOString()).toBe("2026-12-15T12:00:00.000Z");
  });

  it("Packungen werden abgerundet", () => {
    expect(stockView(daily({ counted_stock: 59 }), NOW).packs).toBe(1.9);
  });

  it("ohne Verbrauch: keine Warnung, kein Datum", () => {
    const v = stockView(daily({ daily_usage: 0 }), NOW);
    expect(v).toMatchObject({ status: "idle", isLow: false, daysLeft: null, emptyDate: null });
  });

  it("Kommazahlen beim Verbrauch (1 alle 2 Tage)", () => {
    const v = stockView(daily({ counted_stock: 10, daily_usage: 0.5 }), NOW);
    expect(v.daysLeft).toBe(20);
    expect(v.status).toBe("ok");
  });
});

describe("stockView: Packungsmodus", () => {
  const packages = (closed: number, reorderAt = 1) =>
    daily({ tracking_mode: "packages", counted_stock: closed, reorder_at_packs: reorderAt });

  it.each([
    [0, "low"],
    [1, "low"],
    [2, "warn"],
    [3, "ok"],
  ])("%d geschlossene Packungen -> %s", (closed, status) => {
    expect(stockView(packages(closed), NOW).status).toBe(status);
  });

  it("Grenze ist einstellbar", () => {
    expect(stockView(packages(2, 2), NOW).status).toBe("low");
  });

  it("hat kein Leer-Datum", () => {
    expect(stockView(packages(1), NOW).emptyDate).toBeNull();
  });
});

describe("sortByUrgency", () => {
  it("knappe zuoberst, dann nach Reichweite, dann Name", () => {
    const sorted = sortByUrgency(
      [
        { ...daily({ counted_stock: 600 }), name: "Viel" },
        { ...daily({ daily_usage: 0 }), name: "Ohne" },
        { ...daily({ counted_stock: 12 }), name: "Knapp B" },
        { ...daily({ counted_stock: 12 }), name: "Knapp A" },
        { ...daily({ counted_stock: 60 }), name: "Mittel" },
        { ...daily({ tracking_mode: "packages", counted_stock: 1 }), name: "Salbe" },
      ],
      NOW,
    );
    expect(sorted.map((p) => p.name)).toEqual(["Knapp A", "Knapp B", "Salbe", "Mittel", "Viel", "Ohne"]);
  });
});

describe("productsToAlert", () => {
  const base = { alert_sent_at: null as string | null, archived: false };
  it("nur knappe, noch nicht gewarnte, nicht archivierte", () => {
    const list = [
      { ...daily({ counted_stock: 6 }), ...base, id: "low" },
      { ...daily({ counted_stock: 6 }), ...base, alert_sent_at: NOW.toISOString(), id: "already" },
      { ...daily({ counted_stock: 6 }), ...base, archived: true, id: "archived" },
      { ...daily({ counted_stock: 600 }), ...base, id: "ok" },
    ];
    expect(productsToAlert(list, NOW).map((p) => p.id)).toEqual(["low"]);
  });
});
