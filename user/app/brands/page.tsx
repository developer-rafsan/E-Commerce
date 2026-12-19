import Link from "next/link";
import type { Metadata } from "next";
import { getActiveBrands } from "@/lib/catalog";

export const metadata: Metadata = { title: "সব ব্র্যান্ড | SUMU SHOP", description: "SUMU SHOP-এর ব্র্যান্ড অনুযায়ী পণ্য দেখুন।", alternates: { canonical: "/brands" } };

export default async function BrandsPage() {
  const brands = await getActiveBrands();
  return <main className="mx-auto min-h-screen max-w-7xl px-4 py-12 sm:px-6"><p className="text-sm font-bold text-[#167A3C]">SUMU SHOP / BRANDS</p><h1 className="mt-2 text-3xl font-extrabold text-[#167A3C]">সব ব্র্যান্ড</h1><p className="mt-2 text-gray-500">ব্র্যান্ড বেছে নিয়ে পণ্য দেখুন।</p>{brands.length ? <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">{brands.map((brand,index)=><Link key={brand.id} href={`/brands/${encodeURIComponent(brand.slug)}`} className="rounded-3xl border border-[#e7ebe6] bg-white p-8 text-center transition hover:-translate-y-1 hover:shadow-md"><span className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl text-2xl ${index%2?"bg-[#f8e9e5]":"bg-[#e5efe9]"}`} aria-hidden="true">✦</span><span className="block font-bold text-[#167A3C]">{brand.name}</span><span className="mt-1 block text-xs text-gray-500">{brand.productCount ?? 0} টি পণ্য</span></Link>)}</div> : <p className="mt-8 rounded-2xl bg-white p-8 text-center text-gray-500">এখনো কোনো ব্র্যান্ড যোগ করা হয়নি।</p>}</main>;
}
