import { ProductForm } from "@/components/product-form";
import { PageHeader } from "@/components/ui";
import { t } from "@/lib/i18n/de-CH";
import { getProductOr404 } from "@/lib/products";

export const metadata = { title: t.product.editTitle };

export default async function EditProductPage({ params }: PageProps<"/produkte/[id]/bearbeiten">) {
  const { id } = await params;
  const { product } = await getProductOr404(id);
  return (
    <div className="w-full max-w-3xl">
      <PageHeader title={t.product.editTitle} back={`/produkte/${id}`} />
      <ProductForm product={product} />
    </div>
  );
}
