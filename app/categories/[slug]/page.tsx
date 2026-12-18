import { notFound } from "next/navigation";
import { categories, products } from "@/data/products";
import { ProductGrid } from "@/components/product-grid";
export function generateStaticParams(){return categories.map(c=>({slug:c.slug}))}
export default async function CategoryPage({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const category=categories.find(c=>c.slug===slug);if(!category)notFound();return <main className="mx-auto min-h-screen max-w-7xl px-4 py-10 sm:px-6"><div className="mb-10 rounded-3xl p-8 sm:p-12" style={{backgroundColor:category.tint}}><p className="text-sm font-bold text-[#167A3C]">ক্যাটাগরি / পণ্য</p><h1 className="mt-3 text-3xl font-extrabold text-[#167A3C]">{category.name}</h1><p className="mt-2 text-gray-600">এই ক্যাটাগরির পছন্দের পণ্য বেছে নিন।</p></div><ProductGrid products={products.filter(p=>p.category===slug||p.additionalCategories?.includes(slug))}/></main>}


