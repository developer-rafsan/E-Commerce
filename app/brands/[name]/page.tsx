import { notFound } from "next/navigation";
import { products } from "@/data/products";
import type { Metadata } from "next";
export async function generateMetadata({ params }: { params: Promise<{ name: string }> }): Promise<Metadata> {
  const { name } = await params;
  const brand = decodeURIComponent(name);
  return {
    title: `${brand} | SUMU SHOP`,
    description: `Browse ${brand} products at SUMU SHOP.`,
    alternates: { canonical: `/brands/${encodeURIComponent(brand)}` },
  };
}
import { ProductGrid } from "@/components/product-grid";
export default async function BrandPage({params}:{params:Promise<{name:string}>}){const {name}=await params;const brand=decodeURIComponent(name);const items=products.filter(p=>p.brand===brand);if(!items.length)notFound();return <main className="mx-auto min-h-screen max-w-7xl px-4 py-12 sm:px-6"><div className="mb-9 rounded-3xl bg-[#e5efe9] p-10"><p className="text-sm font-bold text-[#167A3C]">ব্র্যান্ড</p><h1 className="mt-2 text-3xl font-extrabold text-[#167A3C]">{brand}</h1></div><ProductGrid products={items}/></main>}

