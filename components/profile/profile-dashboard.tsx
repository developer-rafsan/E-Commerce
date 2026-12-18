"use client";

import Link from "next/link";
import { useActionState, useState, type KeyboardEvent } from "react";
import { LuChevronDown, LuChevronRight, LuClipboardList, LuHeart, LuLayoutDashboard, LuMessageCircle, LuPhone, LuShoppingBag, LuUserRound, LuMapPin } from "react-icons/lu";
import { ProfileShopping } from "./profile-shopping";
import { RetryOrderEmail } from "./retry-order-email";
import { ProductGrid } from "@/components/product-grid";
import { ProductImage } from "@/components/product-image";
import { useStore } from "@/components/store-provider";
import { formatPrice, products } from "@/data/products";
import { shopConfig } from "@/lib/site-config";
import { saveCustomerDetails, type CustomerDetailsState } from "@/app/profile/actions";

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

type ProfileUser = { name?: string | null; email?: string | null; image?: string | null; username?: string; provider?: string; phone?: string | null; district?: string | null; area?: string | null; address?: string | null };
type ProfileOrder = { id: string; createdAt: string; status: string; confirmationEmailStatus: string; subtotal: number; items: { id: string; productSlug: string; productName: string; unitPrice: number; quantity: number }[] };

export function ProfileDashboard({ user, orders = [], logoutAction }: { user: ProfileUser; orders?: ProfileOrder[]; logoutAction: () => Promise<void> }) {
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
            <ProfileAvatar user={user} />
            <div className="min-w-0"><h2 className="break-words text-lg font-bold">{user?.name || "স্বাগতম!"}</h2><p className="break-all text-sm text-white/90">{user?.username ? `@${user.username}` : "আমার অ্যাকাউন্ট"}</p></div>
          </div>
          <div className="border-b border-gray-100 p-3"><form action={logoutAction}><button type="submit" className="flex min-h-11 w-full items-center justify-center rounded-lg border border-[#a90404] text-sm font-bold text-[#a90404]">লগআউট</button></form></div>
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
              {id === "personal" && <PersonalInfo user={user} />}
              {id === "address" && <CustomerDetailsForm user={user} />}
              {id === "orders" && <section className={panelClass}>
                <h2 className="text-xl font-bold">সাম্প্রতিক অর্ডার</h2>
                {orders.length ? <div className="mt-5 space-y-3">{orders.map(order => <details key={order.id} className="group rounded-xl border border-gray-200 bg-white">
                  <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 rounded-xl p-4 hover:bg-[#f8faf7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#167A3C]">
                    <span className="min-w-0 flex-1"><span className="block truncate font-bold">অর্ডার #{order.id}</span><span className="mt-1 block text-xs text-gray-500">{new Intl.DateTimeFormat("bn-BD", { dateStyle: "medium", timeZone: "Asia/Dhaka" }).format(new Date(order.createdAt))} · {order.items.length} টি পণ্য · {formatPrice(order.subtotal)}</span><span className="mt-1 block truncate text-xs text-gray-600">{order.items.slice(0, 2).map(item => `${item.productName} × ${item.quantity}`).join(", ")}{order.items.length > 2 ? ` এবং আরও ${order.items.length - 2} টি` : ""}</span></span>
                    <span className="rounded-full bg-[#e8f2eb] px-3 py-1 text-xs font-bold text-[#167A3C]">{order.status === "PLACED" ? "অর্ডার করা হয়েছে" : order.status === "CONFIRMED" ? "নিশ্চিত" : order.status === "PROCESSING" ? "প্রস্তুত হচ্ছে" : order.status === "SHIPPED" ? "পাঠানো হয়েছে" : order.status === "DELIVERED" ? "ডেলিভারি হয়েছে" : order.status === "CANCELLED" ? "বাতিল" : "যাচাই অপেক্ষমাণ"}</span>
                    <LuChevronDown size={20} className="shrink-0 text-gray-500 transition-transform group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <div className="border-t border-gray-100 p-4">
                    <h3 className="text-sm font-bold">অর্ডার করা পণ্য</h3>
                    <div className="mt-2 space-y-2 text-sm text-gray-600">{order.items.map(item => { const product = products.find(catalogItem => catalogItem.slug === item.productSlug); return <div key={item.id} className="flex items-center gap-3 rounded-lg border border-gray-100 p-2">{product && <ProductImage product={product} sizes="48px" className="size-12 shrink-0 rounded-lg" />}<span className="min-w-0 flex-1"><span className="block font-semibold text-gray-800">{item.productName}</span><span className="text-xs text-gray-500">পরিমাণ: {item.quantity}</span></span><span className="shrink-0 font-semibold text-[#167A3C]">{formatPrice(item.unitPrice * item.quantity)}</span></div>; })}</div>
                    <p className="mt-3 border-t border-gray-100 pt-3 text-sm font-bold">মোট: <span className="text-[#167A3C]">{formatPrice(order.subtotal)}</span> · Cash on Delivery</p>
                    {order.confirmationEmailStatus !== "SENT" && <RetryOrderEmail orderId={order.id} />}
                  </div>
                </details>)}</div> : <div className="py-12 text-center"><LuClipboardList size={42} className="mx-auto text-[#167A3C]" aria-hidden="true" /><p className="mt-4 font-bold">এখনো কোনো অর্ডার নেই</p><p className="mt-2 text-sm text-gray-500">আপনার প্রথম অর্ডারটি এখানে দেখতে পাবেন।</p><Link href="/shop" className={"mt-5 " + buttonClass}>পণ্য দেখুন</Link></div>}
              </section>}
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

function CustomerDetailsForm({ user }: { user: ProfileUser }) {
  const initialState: CustomerDetailsState = {};
  const [state, formAction, pending] = useActionState(saveCustomerDetails, initialState);
  return (
    <section className={panelClass}>
      <h2 className="text-xl font-bold">ডেলিভারির ঠিকানা</h2>
      <p className="mt-2 text-sm text-gray-500">সংরক্ষিত তথ্য আপনার পরবর্তী চেকআউটে ব্যবহার করা হবে।</p>
      <form action={formAction} className="mt-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold">পূর্ণ নাম<input name="name" type="text" required minLength={2} maxLength={100} defaultValue={user.name ?? ""} autoComplete="name" className={inputClass} /></label>
          <label className="block text-sm font-semibold">মোবাইল নম্বর<input name="phone" type="tel" required maxLength={24} defaultValue={user.phone ?? ""} autoComplete="tel" inputMode="tel" placeholder="01XXXXXXXXX" className={inputClass} /></label>
          <label className="block text-sm font-semibold">জেলা<input name="district" type="text" required minLength={2} maxLength={100} defaultValue={user.district ?? ""} autoComplete="address-level1" className={inputClass} /></label>
          <label className="block text-sm font-semibold">এলাকা / উপজেলা<input name="area" type="text" required minLength={2} maxLength={100} defaultValue={user.area ?? ""} autoComplete="address-level2" className={inputClass} /></label>
          <label className="block text-sm font-semibold sm:col-span-2">সম্পূর্ণ ঠিকানা<textarea name="address" required minLength={8} maxLength={500} defaultValue={user.address ?? ""} autoComplete="street-address" className={`${inputClass} min-h-24`} /></label>
        </div>
        {state.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-[#a90404]">{state.error}</p>}
        {state.saved && <p role="status" className="text-sm font-semibold text-[#167A3C]">আপনার তথ্য সংরক্ষণ করা হয়েছে।</p>}
        <button className={buttonClass} type="submit" disabled={pending}>{pending ? "সংরক্ষণ হচ্ছে…" : "তথ্য সংরক্ষণ করুন"}</button>
      </form>
    </section>
  );
}

function ProfileAvatar({ user }: { user: ProfileUser }) {
  const [failed, setFailed] = useState(false);
  const photo = user?.image;
  return (
    <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/15">
      {photo?.startsWith("https://") && !failed ? (
        // OAuth avatars are remote provider images; load directly without proxying them.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo} alt="" width={48} height={48} referrerPolicy="no-referrer" onError={() => setFailed(true)} className="size-full object-cover" />
      ) : <LuUserRound size={25} aria-hidden="true" />}
    </span>
  );
}

function PersonalInfo({ user }: { user: ProfileUser }) {
  return (
    <section className={panelClass}>
      <h2 className="text-xl font-bold">ব্যক্তিগত তথ্য</h2>
      <p className="mt-2 text-sm text-gray-500">আপনার লগইন অ্যাকাউন্ট থেকে তথ্য স্বয়ংক্রিয়ভাবে নেওয়া হয়েছে।</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold">পূর্ণ নাম<input readOnly value={user?.name ?? ""} className={inputClass} /></label>
        <label className="block text-sm font-semibold">ইউজারনেম<input readOnly value={user?.username ?? ""} className={inputClass} /></label>
        <label className="block text-sm font-semibold">ইমেইল<input readOnly value={user?.email ?? ""} className={inputClass} /></label>
        <label className="block text-sm font-semibold">লগইন মাধ্যম<input readOnly value={user?.provider === "google" ? "Google" : user?.provider === "facebook" ? "Facebook" : user?.provider === "email" ? "ইমেইল" : ""} className={inputClass} /></label>
      </div>

    </section>
  );
}
