import Link from "next/link";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "সব ব্র্যান্ড | SUMU SHOP", description: "SUMU SHOP-এর পণ্য ব্র্যান্ড অনুযায়ী দেখুন।", alternates: { canonical: "/brands" } };
import { products } from "@/data/products";
const brands=Array.from(new Set(products.map(p=>p.brand)));
export default function BrandsPage(){return <main className="mx-auto min-h-screen max-w-7xl px-4 py-12 sm:px-6"><p className="text-sm font-bold text-[#167A3C]">SUMU SHOP / BRANDS</p><h1 className="mt-2 text-3xl font-extrabold text-[#167A3C]">সব ব্র্যান্ড</h1><p className="mt-2 text-gray-500">ব্র্যান্ড বেছে নিয়ে পণ্য দেখুন।</p><div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">{brands.map((brand,i)=><Link key={brand} href={`/brands/${encodeURIComponent(brand)}`} className="rounded-3xl border border-[#e7ebe6] bg-white p-8 text-center transition hover:-translate-y-1 hover:shadow-md"><span className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl text-2xl ${i%2?"bg-[#f8e9e5]":"bg-[#e5efe9]"}`}>✦</span><span className="font-bold text-[#167A3C]">{brand}</span></Link>)}</div></main>}

