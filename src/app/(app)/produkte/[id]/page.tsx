import Link from "next/link";
import { ConfirmAction } from "@/components/client";
import { StockActions } from "@/components/stock-actions";
import {
  ButtonLink,
  Card,
  PageHeader,
  RangeMeter,
  StatusBadge,
  buttonClass,
} from "@/components/ui";
import { formatDateLong, formatDateTime, formatNumber } from "@/lib/format";
import { t } from "@/lib/i18n/de-CH";
import { getProductOr404 } from "@/lib/products";
import { stockView } from "@/lib/stock";
import { deleteProduct } from "../actions";

// Kein Produktname im Titel: Browser-Verlauf und Tab-Leiste bleiben neutral.
export const metadata = { title: "Produkt" };

export default async function ProductPage({
  params,
}: PageProps<"/produkte/[id]">) {
  const { id } = await params;
  const { supabase, product } = await getProductOr404(id);
  const { data: events } = await supabase
    .from("stock_events")
    .select("id, type, quantity, stock_after, created_at")
    .eq("product_id", id)
    .order("created_at", { ascending: false })
    .limit(10);

  const view = stockView(product);
  const isPackages = product.tracking_mode === "packages";
  const unitLabel = isPackages ? "Pack." : product.unit;

  return (
    <div className="flex flex-col gap-4 pb-4">
      <PageHeader
        title={product.name}
        back="/"
        action={
          <Link
            href={`/produkte/${id}/bearbeiten`}
            className={buttonClass("secondary", "md", false)}
          >
            {t.product.edit}
          </Link>
        }
      />

      {/* Handy: Zusammenfassung, Aktionen, Verlauf, Löschen. Desktop: links Info + Verlauf, rechts Aktionen. */}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start">
        <Card className="flex min-w-0 flex-col gap-4 lg:col-start-1 lg:row-start-1">
          <div className="flex items-center justify-between gap-3">
            <span className="text-ink-2">{t.category[product.category]}</span>
            <StatusBadge status={view.status} />
          </div>

          {isPackages ? (
            <p className="num text-5xl font-bold">
              {t.overview.closedPacks(view.current)}
            </p>
          ) : (
            <div className="flex flex-col gap-1">
              <p className="num text-5xl font-bold">
                {view.daysLeft === null ? "–" : t.overview.days(view.daysLeft)}
              </p>
              {view.emptyDate && (
                <p className="text-lg">
                  {t.overview.emptyOn}{" "}
                  <strong>{formatDateLong(view.emptyDate)}</strong>
                </p>
              )}
            </div>
          )}

          <RangeMeter
            status={view.status}
            ratio={
              isPackages
                ? view.current / Math.max(4, product.reorder_at_packs + 3)
                : (view.daysLeft ?? 30) / 30
            }
          />

          <dl className="grid grid-cols-2 gap-3 text-sm">
            {!isPackages && (
              <>
                <div>
                  <dt className="text-ink-2">{t.stock.heading}</dt>
                  <dd className="num text-lg font-bold">
                    {formatNumber(view.current, 0)} {product.unit}
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-2">{t.stock.perDay}</dt>
                  <dd className="num text-lg font-bold">
                    {formatNumber(product.daily_usage, 2)} {product.unit}
                  </dd>
                </div>
              </>
            )}
            <div>
              <dt className="text-ink-2">{t.product.packSize}</dt>
              <dd className="num text-lg font-bold">
                {formatNumber(product.pack_size)}
              </dd>
            </div>
            <div>
              <dt className="text-ink-2">{t.product.source}</dt>
              <dd className="font-bold">
                {product.source_name ||
                  (product.source_type ? t.source[product.source_type] : "–")}
              </dd>
            </div>
          </dl>

          {product.shop_url && (
            <a
              href={product.shop_url}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClass(view.isLow ? "primary" : "secondary")}
            >
              {view.isLow ? t.overview.reorderNow : t.product.openShop} ↗
            </a>
          )}
          {product.note && (
            <p className="whitespace-pre-line rounded-xl bg-surface-2 p-3 text-ink-2">
              {product.note}
            </p>
          )}
        </Card>

        <section
          aria-label={t.stock.heading}
          className="lg:col-start-2 lg:row-span-3 lg:row-start-1"
        >
          <StockActions product={product} current={view.current} />
        </section>

        <Card className="flex min-w-0 flex-col gap-3 lg:col-start-1 lg:row-start-2">
          <h2 className="text-lg font-bold">{t.stock.history}</h2>
          {events && events.length > 0 ? (
            <ol className="flex flex-col divide-y divide-line">
              {events.map((e) => (
                <li
                  key={e.id}
                  className="flex items-baseline justify-between gap-3 py-2"
                >
                  <span>
                    <span className="font-semibold">
                      {t.stock.event[e.type]}
                    </span>
                    <span className="block text-sm text-ink-2">
                      {formatDateTime(new Date(e.created_at))}
                    </span>
                  </span>
                  <span className="num text-right">
                    {e.type === "delivery" &&
                      `+${formatNumber(e.quantity)} Pack. → `}
                    {e.type === "opened" && `−${formatNumber(e.quantity)} → `}
                    {formatNumber(e.stock_after, 0)} {unitLabel}
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-ink-2">{t.stock.historyEmpty}</p>
          )}
        </Card>

        <div className="lg:col-start-1 lg:row-start-3 lg:max-w-xs">
          <ConfirmAction
            trigger={t.product.delete}
            question={t.product.deleteConfirm}
            confirmLabel={t.product.deleteYes}
            action={deleteProduct}
            fields={{ id: product.id }}
          />
        </div>
      </div>

      <ButtonLink href="/" variant="ghost" className="lg:hidden">
        {t.nav.back}
      </ButtonLink>
    </div>
  );
}
