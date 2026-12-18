"use client";
import { useStore } from "@/components/store-provider";
import { Product } from "@/data/products";
export function PurchaseActions({product}:{product:Product}){const {addToCart,toggleFavorite,favorites}=useStore();return <div data-component="purchase-actions" className="mt-7 flex flex-wrap gap-3"><button onClick={()=>addToCart(product.id)} className="rounded-xl bg-[#167A3C] px-6 py-3 font-bold text-white hover:bg-[#0F5D2D]">কার্টে যোগ করুন</button><button onClick={()=>toggleFavorite(product.id)} className="rounded-xl border border-[#167A3C] px-6 py-3 font-bold text-[#167A3C]">{favorites.includes(product.id)?"♥ পছন্দে আছে":"♡ পছন্দে রাখুন"}</button></div>}

