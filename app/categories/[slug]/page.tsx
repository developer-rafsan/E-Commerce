import { notFound } from "next/navigation";
import { categories, products } from "@/data/products";
import { ProductGrid } from "@/components/product-grid";

export function generateStaticParams() {
  return categories.map((category) => ({ slug: category.slug }));
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = categories.find((item) => item.slug === slug);
  if (!category) notFound();

  const categoryProducts = products.filter(
    (product) =>
      product.category === slug || product.additionalCategories?.includes(slug),
  );

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-10 sm:px-6">
      <ProductGrid products={categoryProducts} />
    </main>
  );
}
