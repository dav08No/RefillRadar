import { ProductCard } from "@/components/product-card";
import { ButtonLink, Card, StatusIcon } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { t } from "@/lib/i18n/de-CH";
import { sortByUrgency } from "@/lib/stock";

export const metadata = { title: t.overview.title };

export default async function OverviewPage() {
  const { supabase } = await requireUser();
  const { data, error } = await supabase.from("products").select("*").eq("archived", false);
  if (error) throw new Error("load_failed");

  const products = sortByUrgency(data ?? []);
  const low = products.filter((p) => p.view.status === "low");
  const rest = products.filter((p) => p.view.status !== "low");

  if (products.length === 0) {
    return (
      <div className="flex flex-1 flex-col justify-center gap-6 py-8">
        <Card className="flex flex-col gap-4 text-center">
          <h1 className="text-2xl font-bold">{t.overview.emptyTitle}</h1>
          <p className="text-ink-2">{t.overview.emptyText}</p>
          <ButtonLink href="/produkte/neu">{t.overview.emptyCta}</ButtonLink>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 pb-4">
      <h1 className="sr-only">{t.overview.title}</h1>

      {low.length > 0 ? (
        <section aria-labelledby="knapp" className="flex flex-col gap-3">
          <h2 id="knapp" className="flex items-center gap-2 text-xl font-bold text-low">
            <StatusIcon status="low" className="h-6 w-6" />
            {t.overview.lowHeading(low.length)}
          </h2>
          <ul className="flex flex-col gap-3">
            {low.map((p) => (
              <ProductCard key={p.id} product={p} view={p.view} />
            ))}
          </ul>
        </section>
      ) : (
        <p className="flex items-center gap-2 rounded-[var(--radius-control)] bg-ok-bg px-4 py-3 font-semibold text-ok" role="status">
          <StatusIcon status="ok" />
          {t.overview.allGood}
        </p>
      )}

      {rest.length > 0 && (
        <section aria-labelledby="alle" className="flex flex-col gap-3">
          <h2 id="alle" className="text-lg font-bold text-ink-2">
            {low.length > 0 ? "Weitere Produkte" : "Alle Produkte"}
          </h2>
          <ul className="flex flex-col gap-3">
            {rest.map((p) => (
              <ProductCard key={p.id} product={p} view={p.view} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
