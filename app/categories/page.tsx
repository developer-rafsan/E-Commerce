import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { LuArrowRight } from "react-icons/lu";
import { getActiveCategories } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "সব ক্যাটাগরি | SUMU SHOP",
  description: "SUMU SHOP-এর পণ্য ক্যাটাগরি অনুযায়ী দেখুন।",
  alternates: { canonical: "/categories" },
};

const categoryImages: Record<string, string> = {
  "home-living": "/images/hero/home.webp",
  "beauty-care": "/images/hero/beauty.webp",
  fashion: "/images/hero/everyday.webp",
  gadgets: "/images/categories/gadgets.webp",
  kitchen: "/images/categories/kitchen.webp",
  lighting: "/images/products/minimal-table-lamp.webp",
  "bags-pouches": "/images/products/daily-tote-bag.webp",
  "personal-care": "/images/products/care-brush.webp",
  storage: "/images/products/storage-box.webp",
  "travel-accessories": "/images/products/travel-mug.webp",
};

export default async function CategoriesPage() {
  const categories = await getActiveCategories();
  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="mb-7 sm:mb-9"><h1 className="text-2xl font-extrabold text-[#167A3C] sm:text-3xl">সব ক্যাটাগরি</h1><p className="mt-2 text-sm text-gray-600 sm:text-base">আপনার পছন্দের বিভাগ থেকে পণ্য খুঁজুন।</p></header>
      {!categories.length ? <p className="rounded-2xl bg-white p-8 text-center text-gray-500">এখনো কোনো ক্যাটাগরি যোগ করা হয়নি।</p> : <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
        {categories.map((category) => <Link key={category.id} href={`/categories/${category.slug}`} className="group overflow-hidden rounded-2xl border border-[#e5e9e4] bg-white transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#167A3C]">
          <div className="relative aspect-[1.3] overflow-hidden" style={{ backgroundColor: category.tint }}>{category.image || categoryImages[category.slug] ? <Image src={category.image || categoryImages[category.slug]} alt={category.name} fill sizes="(min-width: 1280px) 220px, (min-width: 640px) 30vw, 45vw" className="object-cover transition-transform duration-300 group-hover:scale-105" /> : <span className="flex h-full items-center justify-center text-5xl text-[#167A3C]">{category.icon}</span>}</div>
          <div className="flex min-h-[72px] items-center justify-between gap-2 px-3 py-3 sm:px-4"><div className="min-w-0"><h2 className="truncate text-sm font-bold text-gray-900 sm:text-base">{category.name}</h2><p className="mt-1 text-xs text-gray-500">{category.productCount ?? 0} টি পণ্য</p></div><LuArrowRight aria-hidden="true" className="h-5 w-5 shrink-0 text-[#167A3C] transition-transform group-hover:translate-x-1" /></div>
        </Link>)}
      </div>}
    </main>
  );
}
