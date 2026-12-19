import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductGrid } from "@/components/product-grid";
import { getActiveBrandBySlug, getBrandProducts, toSlug } from "@/lib/catalog";

type Props = { params: Promise<{ name: string }>; searchParams: Promise<{ page?: string | string[]; sort?: string | string[] }> };

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const { name } = await params;
  const brand = await getActiveBrandBySlug(toSlug(decodeURIComponent(name)));
  if (!brand) return { title: "ব্র্যান্ড পাওয়া যায়নি | SUMU SHOP", robots: { index: false, follow: false } };
  return { title: `${brand.name} | SUMU SHOP`, description: brand.description || `${brand.name} ব্র্যান্ডের পণ্য দেখুন।`, alternates: { canonical: `/brands/${encodeURIComponent(brand.slug)}` } };
}

export default async function BrandPage({ params, searchParams }: Props) {
  const [{ name }, query] = await Promise.all([params, searchParams]);
  const brand = await getActiveBrandBySlug(toSlug(decodeURIComponent(name)));
  if (!brand) notFound();
  const rawPage = typeof query.page === "string" ? Number(query.page) : 1;
  const page = Number.isSafeInteger(rawPage) && rawPage > 0 ? Math.min(rawPage, 100_000) : 1;
  const sort = query.sort === "price-asc" || query.sort === "price-desc" || query.sort === "newest" || query.sort === "name" ? query.sort : "featured";
  const result = await getBrandProducts(brand.slug, { page, pageSize: 24, sort });
  return <main className="mx-auto min-h-screen max-w-7xl px-4 py-8 sm:px-6 sm:py-10"><nav aria-label="ব্রেডক্রাম্ব" className="mb-6 text-sm text-gray-500"><Link href="/">হোম</Link> / <Link href="/brands">ব্র্যান্ড</Link> / {brand.name}</nav><header className="mb-8"><p className="text-sm font-bold text-[#167A3C]">ব্র্যান্ড</p><h1 className="mt-2 text-3xl font-extrabold text-[#167A3C]">{brand.name}</h1>{brand.description && <p className="mt-2 text-gray-600">{brand.description}</p>}</header><ProductGrid products={result.products} />{!result.total && <p className="mt-8 rounded-2xl bg-white p-8 text-center text-gray-500">এই ব্র্যান্ডে এখন কোনো পণ্য নেই।</p>}{result.pageCount > 1 && <nav aria-label="পণ্যের পৃষ্ঠা" className="mt-8 flex justify-center gap-3">{page > 1 && <a href={`?page=${page - 1}&sort=${sort}`} rel="prev" className="rounded-lg border bg-white px-4 py-2">আগের পৃষ্ঠা</a>}<span className="px-3 py-2 text-sm text-gray-500">পৃষ্ঠা {page} / {result.pageCount}</span>{page < result.pageCount && <a href={`?page=${page + 1}&sort=${sort}`} rel="next" className="rounded-lg border bg-white px-4 py-2">পরের পৃষ্ঠা</a>}</nav>}</main>;
}
