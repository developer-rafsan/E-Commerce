"use client";

import Link from "next/link";
import { LuArrowRight, LuClipboardCheck, LuHeart, LuShoppingBag } from "react-icons/lu";
import { useStore } from "@/components/store-provider";
import { formatPrice } from "@/data/products";

export function ProfileShopping({ onSelect }: { onSelect: (tab: "cart" | "favorites") => void }) {
  const { cart, favorites, catalogProducts } = useStore();
  const quantity = catalogProducts.reduce((total, product) => total + (cart[product.id] ?? 0), 0);
  const subtotal = catalogProducts.reduce((total, product) => total + product.price * (cart[product.id] ?? 0), 0);
  const number = new Intl.NumberFormat("bn-BD");

  const options = [
    { title: "আমার কার্ট", count: number.format(quantity), description: `পণ্যের মূল্য ${formatPrice(subtotal)}`, tab: "cart" as const, icon: LuShoppingBag, color: "bg-[#e8f2eb] text-[#167A3C]" },
    { title: "পছন্দের তালিকা", count: number.format(favorites.length), description: "সংরক্ষিত পণ্য দেখুন", tab: "favorites" as const, icon: LuHeart, color: "bg-[#f8e9e9] text-[#a90404]" },
  ];

  return (
    <section data-component="profile-page__shopping" className="rounded-2xl border border-[#e3e8e2] bg-white p-5 sm:p-6">
      <h2 className="text-xl font-bold text-gray-900">আমার কেনাকাটা</h2>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {options.map(({ title, count, description, tab, icon: Icon, color }) => (
          <button key={tab} type="button" onClick={() => onSelect(tab)} className="group text-left rounded-xl border border-[#e3e8e2] p-4 hover:border-[#167A3C]">
            <div className="flex items-center justify-between gap-2">
              <span className={`flex size-11 items-center justify-center rounded-xl ${color}`}><Icon size={22} aria-hidden="true" /></span>
              <LuArrowRight size={19} className="text-gray-400 group-hover:text-[#167A3C]" aria-hidden="true" />
            </div>
            <p className="mt-4 text-2xl font-extrabold text-gray-900">{count} <span className="text-sm font-medium text-gray-500">টি পণ্য</span></p>
            <h3 className="mt-1 font-bold text-gray-900">{title}</h3>
            <p className="mt-1 text-sm text-gray-500">{description}</p>
          </button>
        ))}
      </div>
      <div className="mt-5 flex flex-col gap-4 rounded-xl bg-[#f1f6f1] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <LuClipboardCheck size={27} className="shrink-0 text-[#167A3C]" aria-hidden="true" />
          <div>
            <h3 className="font-bold text-gray-900">অর্ডার করুন</h3>
            <p className="mt-1 text-sm text-gray-600">পণ্য হাতে পেয়ে মূল্য পরিশোধ করুন।</p>
          </div>
        </div>
        <Link href={quantity > 0 ? "/checkout" : "/shop"} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#167A3C] px-5 py-2.5 text-sm font-bold text-white">
          {quantity > 0 ? "অর্ডার করুন" : "পণ্য দেখুন"} <LuArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
