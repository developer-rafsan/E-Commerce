import Link from "next/link";
import type { Metadata } from "next";
import { ProductGrid } from "@/components/product-grid";
import { SectionHeading } from "@/components/section-heading";
import { getActiveBrands, getActiveCategories, getCatalogProducts, type ProductSort } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "সকল পণ্য | SUMU SHOP",
  description: "SUMU SHOP-এর পণ্য দেখুন এবং Cash on Delivery-এ অর্ডার করুন।",
  alternates: { canonical: "/shop" },
};

type SearchParams = {
  q?: string | string[];
  sort?: string | string[];
  category?: string | string[];
  brand?: string | string[];
  min?: string | string[];
  max?: string | string[];
  stock?: string | string[];
  sale?: string | string[];
  page?: string | string[];
};

function one(value: string | string[] | undefined) {
  return typeof value === "string" ? value : "";
}

function safePrice(value: string) {
  if (!/^\d{1,7}$/.test(value)) return undefined;
  return Number(value);
}

function pageHref(params: URLSearchParams, page: number) {
  const next = new URLSearchParams(params);
  next.set("page", String(page));
  return `/shop?${next.toString()}`;
}

export default async function ShopPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const q = one(params.q).normalize("NFC").trim().slice(0, 100);
  const legacyOffer = one(params.sort) === "offers";
  const sortValue = legacyOffer ? "newest" : one(params.sort);
  const validSort: ProductSort = ["newest", "price-asc", "price-desc", "name", "featured"].includes(sortValue)
    ? sortValue as ProductSort
    : "featured";
  const category = one(params.category).slice(0, 100);
  const brand = one(params.brand).slice(0, 100);
  const minPrice = safePrice(one(params.min));
  const maxPrice = safePrice(one(params.max));
  const parsedPage = Number(one(params.page));
  const page = Number.isSafeInteger(parsedPage) && parsedPage > 0 ? Math.min(parsedPage, 100_000) : 1;
  const onSale = legacyOffer || one(params.sale) === "1";
  const activeFilters = new URLSearchParams();
  if (q) activeFilters.set("q", q);
  if (category) activeFilters.set("category", category);
  if (brand) activeFilters.set("brand", brand);
  if (minPrice !== undefined) activeFilters.set("min", String(minPrice));
  if (maxPrice !== undefined) activeFilters.set("max", String(maxPrice));
  if (one(params.stock) === "1") activeFilters.set("stock", "1");
  if (onSale) activeFilters.set("sale", "1");
  if (sortValue && sortValue !== "offers") activeFilters.set("sort", validSort);

  const [{ products, total, pageCount }, categories, brands] = await Promise.all([
    getCatalogProducts({ query: q, category, brand, minPrice, maxPrice, inStock: one(params.stock) === "1", onSale, sort: validSort, page, pageSize: 24 }),
    getActiveCategories(),
    getActiveBrands(),
  ]);

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6 sm:mb-8">
        <h1 className="break-words text-2xl font-extrabold text-[#167A3C] sm:text-3xl">{q ? `“${q}” খুঁজুন` : onSale ? "অফারের পণ্য" : "সকল পণ্য"}</h1>
        <p className="mt-2 text-sm text-gray-600 sm:text-base">পণ্য খুঁজুন, ফিল্টার করুন এবং পছন্দের পণ্য বেছে নিন।</p>
      </div>

      <form action="/shop" method="get" className="mb-7 grid gap-3 rounded-2xl border border-[#e3e8e2] bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="text-sm font-semibold">পণ্য খুঁজুন<input name="q" maxLength={100} defaultValue={q} className="mt-1 min-h-11 w-full rounded-lg border border-gray-200 px-3" /></label>
        <label className="text-sm font-semibold">ক্যাটাগরি<select name="category" defaultValue={category} className="mt-1 min-h-11 w-full rounded-lg border border-gray-200 bg-white px-3"><option value="">সব ক্যাটাগরি</option>{categories.map(item => <option key={item.id} value={item.slug}>{item.name}</option>)}</select></label>
        <label className="text-sm font-semibold">ব্র্যান্ড<select name="brand" defaultValue={brand} className="mt-1 min-h-11 w-full rounded-lg border border-gray-200 bg-white px-3"><option value="">সব ব্র্যান্ড</option>{brands.map(item => <option key={item.id} value={item.slug}>{item.name}</option>)}</select></label>
        <label className="text-sm font-semibold">সাজান<select name="sort" defaultValue={validSort} className="mt-1 min-h-11 w-full rounded-lg border border-gray-200 bg-white px-3"><option value="featured">বাছাই করা</option><option value="newest">নতুন পণ্য</option><option value="price-asc">দাম: কম থেকে বেশি</option><option value="price-desc">দাম: বেশি থেকে কম</option><option value="name">নাম</option></select></label>
        <label className="text-sm font-semibold">সর্বনিম্ন দাম<input name="min" inputMode="numeric" pattern="[0-9]*" defaultValue={minPrice} className="mt-1 min-h-11 w-full rounded-lg border border-gray-200 px-3" /></label>
        <label className="text-sm font-semibold">সর্বোচ্চ দাম<input name="max" inputMode="numeric" pattern="[0-9]*" defaultValue={maxPrice} className="mt-1 min-h-11 w-full rounded-lg border border-gray-200 px-3" /></label>
        <label className="flex min-h-11 items-center gap-2 self-end text-sm"><input type="checkbox" name="stock" value="1" defaultChecked={one(params.stock) === "1"} className="size-4 accent-[#167A3C]" />স্টকে আছে</label>
        <label className="flex min-h-11 items-center gap-2 self-end text-sm"><input type="checkbox" name="sale" value="1" defaultChecked={onSale} className="size-4 accent-[#167A3C]" />অফার পণ্য</label>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-4"><button className="min-h-11 rounded-lg bg-[#167A3C] px-5 font-bold text-white">ফিল্টার দেখুন</button><Link href="/shop" className="inline-flex min-h-11 items-center rounded-lg border border-gray-200 px-5 font-semibold">ফিল্টার মুছুন</Link></div>
      </form>

      <SectionHeading title={`${total} টি পণ্য`} subtitle="পছন্দের পণ্য বেছে নিন" />
      <ProductGrid products={products} />
      {!products.length && <Link href="/shop" className="mx-auto mt-4 block w-fit rounded-lg bg-[#167A3C] px-5 py-3 text-sm font-bold text-white">সব পণ্য দেখুন</Link>}
      {pageCount > 1 && <nav aria-label="পণ্যের পৃষ্ঠা" className="mt-8 flex flex-wrap items-center justify-center gap-2"><span className="mr-2 text-sm text-gray-500">পৃষ্ঠা {page} / {pageCount}</span>{page > 1 && <Link rel="prev" href={pageHref(activeFilters, page - 1)} className="rounded-lg border bg-white px-4 py-2">আগের পৃষ্ঠা</Link>}{page < pageCount && <Link rel="next" href={pageHref(activeFilters, page + 1)} className="rounded-lg border bg-white px-4 py-2">পরের পৃষ্ঠা</Link>}</nav>}
    </main>
  );
}
