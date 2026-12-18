import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { categories, products } from "@/data/products";
import { ProductGrid } from "@/components/product-grid";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> { const { slug } = await params; const category = categories.find(item => item.slug === slug); if (!category) return { title: "ক্যাটাগরি পাওয়া যায়নি | SUMU SHOP", robots: { index: false, follow: false } }; return { title: `${category.name} | SUMU SHOP`, description: `${category.name} ক্যাটাগরির পণ্য দেখুন।`, alternates: { canonical: `/categories/${category.slug}` } }; }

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
