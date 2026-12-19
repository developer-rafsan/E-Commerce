"use client";
import Link from "next/link";
import { useStore } from "@/components/store-provider";
import { ProductGrid } from "@/components/product-grid";
export default function FavoritesPage(){const {favorites,catalogProducts,catalogLoading,ready}=useStore();const saved=catalogProducts.filter(p=>favorites.includes(p.id));return <main className="mx-auto min-h-[65vh] max-w-7xl px-4 py-12 sm:px-6"><h1 className="text-3xl font-extrabold text-[#167A3C]">পছন্দের তালিকা</h1><p className="mt-2 text-gray-500">আপনার পছন্দ করে রাখা পণ্যগুলো এখানে আছে।</p><div className="mt-8">{(!ready||catalogLoading)?<div role="status" className="rounded-3xl bg-white p-10 text-center text-gray-500">পছন্দের পণ্য যাচাই করা হচ্ছে…</div>:saved.length?<ProductGrid products={saved}/>:<div className="rounded-3xl bg-white p-10 text-center"><p className="text-gray-500">এখনো কোনো পণ্য পছন্দে রাখেননি।</p><Link href="/shop" className="mt-5 inline-block rounded-xl bg-[#167A3C] px-6 py-3 font-bold text-white">পণ্য দেখুন</Link></div>}</div></main>}

