import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductGrid } from "@/components/product-grid";
import { getActiveCategoryBySlug, getCategoryProducts } from "@/lib/catalog";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string | string[]; sort?: string | string[] }> };

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const { slug } = await params;
  const category = await getActiveCategoryBySlug(slug);
  if (!category) return { title: "ক্যাটাগরি পাওয়া যায়নি | SUMU SHOP", robots: { index: false, follow: false } };
  return { title: `${category.name} | SUMU SHOP`, description: category.description || `${category.name} ক্যাটাগরির পণ্য দেখুন।`, alternates: { canonical: `/categories/${category.slug}` } };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const category = await getActiveCategoryBySlug(slug);
  if (!category) notFound();
  const rawPage = typeof query.page === "string" ? Number(query.page) : 1;
  const page = Number.isSafeInteger(rawPage) && rawPage > 0 ? Math.min(rawPage, 100_000) : 1;
  const sort = query.sort === "price-asc" || query.sort === "price-desc" || query.sort === "newest" || query.sort === "name" ? query.sort : "featured";
  const result = await getCategoryProducts(slug, { page, pageSize: 24, sort });
  return <main className="mx-auto min-h-screen max-w-7xl px-4 py-8 sm:px-6 sm:py-10"><header className="mb-8"><p className="text-sm font-semibold text-[#167A3C]">ক্যাটাগরি / পণ্য</p><h1 className="mt-2 text-3xl font-extrabold text-[#167A3C]">{category.name}</h1><p className="mt-2 text-gray-600">{category.description || `এই ক্যাটাগরির ${result.total} টি পণ্য দেখুন।`}</p></header><ProductGrid products={result.products} />{!result.total && <p className="mt-8 rounded-2xl bg-white p-8 text-center text-gray-500">এই ক্যাটাগরিতে এখন কোনো পণ্য নেই।</p>}{result.pageCount > 1 && <nav aria-label="পণ্যের পৃষ্ঠা" className="mt-8 flex justify-center gap-3">{page > 1 && <a href={`?page=${page - 1}&sort=${sort}`} rel="prev" className="rounded-lg border bg-white px-4 py-2">আগের পৃষ্ঠা</a>}<span className="px-3 py-2 text-sm text-gray-500">পৃষ্ঠা {page} / {result.pageCount}</span>{page < result.pageCount && <a href={`?page=${page + 1}&sort=${sort}`} rel="next" className="rounded-lg border bg-white px-4 py-2">পরের পৃষ্ঠা</a>}</nav>}</main>;
}
