import { ProductCard } from "@/components/product-card";
import { ButtonLink, Card, StatusIcon } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { formatDateLong } from "@/lib/format";
import { t } from "@/lib/i18n/de-CH";
import { sortByUrgency } from "@/lib/stock";

export const metadata = { title: t.overview.title };

const GRID = "grid gap-3 md:grid-cols-2 xl:grid-cols-3";

export default async function OverviewPage() {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("archived", false);
  if (error) throw new Error("load_failed");

  const products = sortByUrgency(data ?? []);
  const low = products.filter((p) => p.view.status === "low");
  const rest = products.filter((p) => p.view.status !== "low");

  const header = (
    <header className="hidden items-end justify-between gap-4 pb-2 lg:flex">
      <div>
        <p className="text-ink-2">{formatDateLong(new Date())}</p>
        <h1 className="text-3xl font-bold">{t.overview.title}</h1>
      </div>
      <ButtonLink href="/produkte/neu" full={false} size="md">
        + {t.nav.add}
      </ButtonLink>
    </header>
  );

  if (products.length === 0) {
    return (
      <div className="flex flex-1 flex-col gap-6">
        {header}
        <div className="flex flex-1 items-center justify-center py-8">
          <Card className="flex max-w-md flex-col gap-4 text-center">
            <h2 className="text-2xl font-bold">{t.overview.emptyTitle}</h2>
            <p className="text-ink-2">{t.overview.emptyText}</p>
            <ButtonLink href="/produkte/neu">{t.overview.emptyCta}</ButtonLink>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 pb-4">
      {header}
      <h1 className="sr-only lg:hidden">{t.overview.title}</h1>

      {low.length > 0 ? (
        <section
          aria-labelledby="knapp"
          className="flex flex-col gap-3 lg:rounded-[var(--radius-card)] lg:bg-low-bg/60 lg:p-5"
        >
          <h2
            id="knapp"
            className="flex items-center gap-2 text-xl font-bold text-low"
          >
            <StatusIcon status="low" className="h-6 w-6" />
            {t.overview.lowHeading(low.length)}
          </h2>
          <ul className={GRID}>
            {low.map((p) => (
              <ProductCard key={p.id} product={p} view={p.view} />
            ))}
          </ul>
        </section>
      ) : (
        <p
          className="flex items-center gap-2 rounded-[var(--radius-control)] bg-ok-bg px-4 py-3 font-semibold text-ok"
          role="status"
        >
          <StatusIcon status="ok" />
          {t.overview.allGood}
        </p>
      )}

      {rest.length > 0 && (
        <section aria-labelledby="alle" className={`flex flex-col gap-3 ${low.length > 0 ? "lg:px-5" : ""}`}>
          <h2 id="alle" className="text-lg font-bold text-ink-2">
            {low.length > 0 ? "Weitere Produkte" : "Alle Produkte"}
          </h2>
          <ul className={GRID}>
            {rest.map((p) => (
              <ProductCard key={p.id} product={p} view={p.view} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
