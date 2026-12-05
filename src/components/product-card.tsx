import Link from "next/link";
import type { Product } from "@/lib/database.types";
import type { StockView } from "@/lib/stock";
import { formatDate, formatNumber } from "@/lib/format";
import { t } from "@/lib/i18n/de-CH";
import { RangeMeter, StatusBadge, cx } from "./ui";

type Props = { product: Product; view: StockView };

export function ProductCard({ product, view }: Props) {
  const isPackages = product.tracking_mode === "packages";
  const ratio = isPackages
    ? view.current / Math.max(4, product.reorder_at_packs + 3)
    : view.daysLeft === null
      ? 1
      : view.daysLeft / 30;

  // Hauptzahl: Tage (täglich) oder geschlossene Packungen (unregelmässig)
  const headline = isPackages
    ? t.overview.closedPacks(view.current)
    : view.daysLeft === null
      ? `${formatNumber(view.current)} ${product.unit}`
      : t.overview.days(view.daysLeft);

  const detail = isPackages
    ? null
    : view.emptyDate
      ? `${t.overview.emptyOn} ${formatDate(view.emptyDate)}`
      : t.status.idle;

  const stockLine = isPackages
    ? null
    : `${formatNumber(view.current, 0)} ${product.unit}${view.packs !== null ? ` · ${formatNumber(view.packs)} Pack.` : ""}`;

  return (
    <li>
      <Link
        href={`/produkte/${product.id}`}
        className={cx(
          "flex h-full flex-col gap-3 rounded-[var(--radius-card)] bg-surface p-4 shadow-[var(--shadow-card)]",
          "border-2 border-transparent hover:border-line active:scale-[0.99] transition-transform",
          view.status === "low" && "border-low/40",
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-lg font-bold">{product.name}</h3>
            {stockLine && <p className="num text-sm text-ink-2">{stockLine}</p>}
          </div>
          <StatusBadge status={view.status} />
        </div>
        <div className="mt-auto flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <p className="num text-3xl font-bold leading-none">{headline}</p>
          {detail && <p className="text-right text-ink-2">{detail}</p>}
        </div>
        <RangeMeter status={view.status} ratio={ratio} />
      </Link>
    </li>
  );
}
