"use client";

import Link from "next/link";
import { useState, type FormEvent, type KeyboardEvent } from "react";
import { LuChevronRight, LuClipboardList, LuHeart, LuLayoutDashboard, LuMessageCircle, LuPhone, LuShoppingBag, LuUserRound, LuMapPin } from "react-icons/lu";
import { ProfileShopping } from "./profile-shopping";
import { ProductGrid } from "@/components/product-grid";
import { ProductImage } from "@/components/product-image";
import { useStore } from "@/components/store-provider";
import { formatPrice, products } from "@/data/products";
import { shopConfig } from "@/lib/site-config";

const tabs = [
  { id: "overview", label: "ড্যাশবোর্ড", icon: LuLayoutDashboard },
  { id: "personal", label: "ব্যক্তিগত তথ্য", icon: LuUserRound },
  { id: "orders", label: "সাম্প্রতিক অর্ডার", icon: LuClipboardList },
  { id: "address", label: "ডেলিভারির ঠিকানা", icon: LuMapPin },
  { id: "cart", label: "আমার কার্ট", icon: LuShoppingBag },
  { id: "favorites", label: "পছন্দের তালিকা", icon: LuHeart },
  { id: "support", label: "কাস্টমার সাপোর্ট", icon: LuMessageCircle },
] as const;

type Tab = (typeof tabs)[number]["id"];

const panelClass = "rounded-2xl border border-[#e3e8e2] bg-white p-5 sm:p-6";
const inputClass = "mt-2 min-h-12 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 outline-none focus:border-[#167A3C] focus:ring-2 focus:ring-[#167A3C]/10";
const buttonClass = "inline-flex min-h-11 items-center justify-center rounded-lg bg-[#167A3C] px-5 py-2.5 text-sm font-bold text-white";

export function ProfileDashboard() {
  const [active, setActive] = useState<Tab>("overview");
  const { cart, favorites } = useStore();

  function navigateTabs(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = event.key === "ArrowDown" || event.key === "ArrowRight" ? (index + 1) % tabs.length
      : event.key === "ArrowUp" || event.key === "ArrowLeft" ? (index + tabs.length - 1) % tabs.length
      : event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : null;
    if (next === null) return;
    event.preventDefault();
    setActive(tabs[next].id);
    document.getElementById("profile-tab-" + tabs[next].id)?.focus();
  }

  return (
    <main data-component="profile-page" className="mx-auto min-h-[65vh] max-w-7xl px-4 py-6 sm:px-6 sm:py-10">
      <h1 className="sr-only">আমার প্রোফাইল</h1>
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-7">
        <aside className="min-w-0 overflow-hidden rounded-2xl border border-[#e3e8e2] bg-white">
          <div className="flex items-center gap-3 bg-[#a90404] p-5 text-white">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white/15"><LuUserRound size={25} aria-hidden="true" /></span>
            <div><h2 className="text-lg font-bold">স্বাগতম!</h2><p className="text-sm text-white/90">অতিথি প্রোফাইল</p></div>
          </div>
          <div role="tablist" aria-label="প্রোফাইল মেনু" className="flex gap-1 overflow-x-auto p-3 lg:flex-col">
            {tabs.map(({ id, label, icon: Icon }, index) => (
              <button key={id} id={"profile-tab-" + id} role="tab" type="button" aria-selected={active === id} aria-controls={"profile-panel-" + id} tabIndex={active === id ? 0 : -1} onKeyDown={event => navigateTabs(event, index)} onClick={() => setActive(id)} className={`flex min-h-12 shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-semibold ${active === id ? "bg-[#e8f2eb] text-[#167A3C]" : "text-gray-700 hover:bg-gray-50"}`}>
                <Icon size={20} className="shrink-0" aria-hidden="true" /><span className="flex-1 whitespace-nowrap">{label}</span><LuChevronRight size={16} className="hidden lg:block" aria-hidden="true" />
              </button>
            ))}
          </div>
        </aside>
        <div className="min-w-0">
          {tabs.map(({ id }) => (
            <div key={id} role="tabpanel" id={"profile-panel-" + id} aria-labelledby={"profile-tab-" + id} hidden={active !== id} tabIndex={0}>
              {id === "overview" && <ProfileShopping onSelect={tab => { setActive(tab); document.getElementById("profile-tab-" + tab)?.focus(); }} />}
              {id === "personal" && <ProfileForm title="ব্যক্তিগত তথ্য" fields={[["name", "পূর্ণ নাম", "text"], ["phone", "মোবাইল নম্বর", "tel"], ["email", "ইমেইল", "email"]]} />}
              {id === "address" && <ProfileForm title="ডেলিভারির ঠিকানা" fields={[["district", "জেলা", "text"], ["area", "এলাকা / উপজেলা", "text"], ["address", "সম্পূর্ণ ঠিকানা", "text"]]} />}
              {id === "orders" && <section className={panelClass}><h2 className="text-xl font-bold">সাম্প্রতিক অর্ডার</h2><div className="py-12 text-center"><LuClipboardList size={42} className="mx-auto text-[#167A3C]" aria-hidden="true" /><p className="mt-4 font-bold">কোনো সংরক্ষিত অর্ডার নেই</p><p className="mt-2 text-sm text-gray-500">অর্ডার ইতিহাসের সেবা এখনো চালু হয়নি। অর্ডারের তথ্য জানতে মেসেঞ্জারে যোগাযোগ করুন।</p><a href={shopConfig.messengerUrl} target="_blank" rel="noopener noreferrer" className={"mt-5 " + buttonClass}>অর্ডারের তথ্য জানুন</a></div></section>}
              {id === "cart" && <section className={panelClass}><h2 className="mb-4 text-xl font-bold">আমার কার্ট</h2>{products.filter(p => cart[p.id]).map(product => <div key={product.id} className="flex items-center gap-3 border-b border-gray-100 py-3"><ProductImage product={product} sizes="64px" className="size-16 shrink-0 rounded-lg" /><Link href={"/product/" + product.slug} className="min-w-0 flex-1 font-semibold">{product.name}<span className="block text-sm text-gray-500">{cart[product.id]} টি</span></Link><span className="shrink-0 text-sm font-bold text-[#167A3C]">{formatPrice(product.price * cart[product.id])}</span></div>)}{Object.keys(cart).length === 0 && <p className="py-8 text-center text-gray-500">আপনার কার্ট খালি।</p>}<Link href={Object.keys(cart).length ? "/cart" : "/shop"} className={"mt-5 " + buttonClass}>{Object.keys(cart).length ? "কার্ট পরিচালনা করুন" : "পণ্য দেখুন"}</Link></section>}
              {id === "favorites" && <section className={panelClass}><h2 className="mb-5 text-xl font-bold">পছন্দের তালিকা</h2><ProductGrid products={products.filter(p => favorites.includes(p.id))} /></section>}
              {id === "support" && <section className={panelClass}><h2 className="text-xl font-bold">কাস্টমার সাপোর্ট</h2><div className="mt-5 grid gap-3 sm:grid-cols-2"><a href={"tel:" + shopConfig.phoneNumber} className="flex items-center gap-3 rounded-xl border border-gray-200 p-4"><LuPhone size={24} className="text-[#167A3C]" /><span>কল করুন<bdi className="block text-sm text-gray-500">{shopConfig.phoneDisplay}</bdi></span></a><a href={shopConfig.messengerUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl border border-gray-200 p-4"><LuMessageCircle size={24} className="text-blue-600" /> মেসেঞ্জারে যোগাযোগ</a></div></section>}
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

function ProfileForm({ title, fields }: { title: string; fields: string[][] }) {
  const [saved, setSaved] = useState(false);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaved(true);
  }

  return (
    <section className={panelClass}>
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="mt-2 text-sm text-gray-500">তথ্য এই পেজে অস্থায়ীভাবে থাকবে। অ্যাকাউন্ট সেবা চালু হলে স্থায়ীভাবে সংরক্ষণ করা যাবে।</p>
      <form onSubmit={submit} onChange={() => setSaved(false)} className="mt-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map(([name, label, type]) => <label key={name} className="block text-sm font-semibold">{label}<input name={name} type={type} maxLength={name === "address" ? 500 : 100} className={inputClass} required={name !== "email"} autoComplete={name === "phone" ? "tel" : name === "name" ? "name" : name === "email" ? "email" : name === "address" ? "street-address" : undefined} /></label>)}
        </div>
        <button className={buttonClass} type="submit">তথ্য নিশ্চিত করুন</button>
        <p role="status" className="text-sm text-[#167A3C]">{saved ? "তথ্য নিশ্চিত হয়েছে। এই পেজে অস্থায়ীভাবে রাখা আছে।" : ""}</p>
      </form>
    </section>
  );
}
