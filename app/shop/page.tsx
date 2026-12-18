import Link from "next/link";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "সকল পণ্য | SUMU SHOP", description: "SUMU SHOP-এর পণ্য দেখুন এবং Cash on Delivery-এ অর্ডার করুন।", alternates: { canonical: "/shop" } };
import { categories, products } from "@/data/products";
import { ProductGrid } from "@/components/product-grid";
import { SectionHeading } from "@/components/section-heading";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; sort?: string | string[] }>;
}) {
  const { q: query, sort } = await searchParams;
  const q = typeof query === "string" ? query.trim().slice(0, 100) : "";
  const normalizedQuery = q.normalize("NFC").toLowerCase();
  const offersOnly = sort === "offers";
  const categoryNames = new Map(categories.map(category => [category.slug, category.name]));
  const filtered = products.filter(product => {
    if (offersOnly && (!product.oldPrice || product.oldPrice <= product.price)) return false;

    const categoryLabels = [product.category, ...(product.additionalCategories ?? [])]
      .map(slug => `${slug} ${categoryNames.get(slug) ?? ""}`);
    const searchable = [product.name, product.slug, product.brand, ...categoryLabels]
      .join(" ").normalize("NFC").toLowerCase();
    return searchable.includes(normalizedQuery);
  });

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6 sm:mb-8">
        <h1 className="break-words text-2xl font-extrabold text-[#167A3C] sm:text-3xl">{q ? `“${q}” খুঁজুন` : offersOnly ? "অফারের পণ্য" : "সকল পণ্য"}</h1>
        <p className="mt-2 text-sm text-gray-600 sm:text-base">পছন্দের পণ্য বেছে নিন এবং কার্টে যোগ করুন।</p>
      </div>
      <div className="mb-6 flex flex-wrap gap-2 sm:mb-8">
        {categories.map(category => (
          <Link key={category.slug} href={`/categories/${category.slug}`} className="rounded-full border border-[#d8e2db] bg-white px-4 py-2 text-sm font-semibold hover:bg-[#e5efe9]">
            {category.name}
          </Link>
        ))}
      </div>
      <SectionHeading title={`${filtered.length} টি পণ্য`} subtitle="পছন্দের পণ্য দেখে নিন" />
      <ProductGrid products={filtered} />
      {filtered.length === 0 && <Link href="/shop" className="mx-auto mt-4 block w-fit rounded-lg bg-[#167A3C] px-5 py-3 text-sm font-bold text-white">সকল পণ্য দেখুন</Link>}
    </main>
  );
}
