import { ProductForm } from "@/components/product-form";
import { PageHeader } from "@/components/ui";
import { t } from "@/lib/i18n/de-CH";

export const metadata = { title: t.product.newTitle };

export default function NewProductPage() {
  return (
    <div className="w-full max-w-3xl">
      <PageHeader title={t.product.newTitle} back="/" />
      <ProductForm />
    </div>
  );
}
