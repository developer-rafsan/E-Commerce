"use client";

import Link from "next/link";
import Image from "next/image";
import { useActionState, useState, type KeyboardEvent } from "react";
import { LuChevronDown, LuChevronRight, LuCheck, LuClipboardList, LuHeart, LuLayoutDashboard, LuMessageCircle, LuPhone, LuPlus, LuShoppingBag, LuTrash2, LuUserRound, LuMapPin } from "react-icons/lu";
import { ProfileShopping } from "./profile-shopping";
import { RetryOrderEmail } from "./retry-order-email";
import { ProductGrid } from "@/components/product-grid";
import { ProductImage } from "@/components/product-image";
import { useStore } from "@/components/store-provider";
import { formatPrice } from "@/data/products";
import { shopConfig } from "@/lib/site-config";
import { deleteAddress, saveAddress, setDefaultAddress, type CustomerDetailsState } from "@/app/profile/actions";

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
type ProfileOrder = { id: string; orderNumber: string | null; createdAt: string; status: string; confirmationEmailStatus: string; subtotal: number; deliveryCharge: number; total: number; items: { id: string; productSlug: string; productName: string; productImage: string | null; unitPrice: number; quantity: number }[] };
type ProfileAddress = { id: string; label: string; name: string; phone: string; district: string; area: string; address: string; isDefault: boolean };

export function ProfileDashboard({ user, orders = [], addresses = [], logoutAction }: { user: ProfileUser; orders?: ProfileOrder[]; addresses?: ProfileAddress[]; logoutAction: () => Promise<void> }) {
  const [active, setActive] = useState<Tab>("overview");
  const { cart, favorites, catalogProducts } = useStore();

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
              {id === "address" && <CustomerDetailsForm user={user} addresses={addresses} />}
              {id === "orders" && <section className={panelClass}>
                <h2 className="text-xl font-bold">সাম্প্রতিক অর্ডার</h2>
                {orders.length ? <div className="mt-5 space-y-3">{orders.map(order => <details key={order.id} className="group rounded-xl border border-gray-200 bg-white">
                  <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 rounded-xl p-4 hover:bg-[#f8faf7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#167A3C]">
                    <span className="min-w-0 flex-1"><span className="block truncate font-bold">অর্ডার #{order.orderNumber ?? order.id}</span><span className="mt-1 block text-xs text-gray-500">{new Intl.DateTimeFormat("bn-BD", { dateStyle: "medium", timeZone: "Asia/Dhaka" }).format(new Date(order.createdAt))} · {order.items.length} টি পণ্য · {formatPrice(order.total || order.subtotal + order.deliveryCharge)}</span><span className="mt-1 block truncate text-xs text-gray-600">{order.items.slice(0, 2).map(item => `${item.productName} × ${item.quantity}`).join(", ")}{order.items.length > 2 ? ` এবং আরও ${order.items.length - 2} টি` : ""}</span></span>
                    <span className="rounded-full bg-[#e8f2eb] px-3 py-1 text-xs font-bold text-[#167A3C]">{order.status === "PLACED" ? "অর্ডার করা হয়েছে" : order.status === "CONFIRMED" ? "নিশ্চিত" : order.status === "PROCESSING" ? "প্রস্তুত হচ্ছে" : order.status === "SHIPPED" ? "পাঠানো হয়েছে" : order.status === "DELIVERED" ? "ডেলিভারি হয়েছে" : order.status === "CANCELLED" ? "বাতিল" : "যাচাই অপেক্ষমাণ"}</span>
                    <LuChevronDown size={20} className="shrink-0 text-gray-500 transition-transform group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <div className="border-t border-gray-100 p-4">
                    <h3 className="text-sm font-bold">অর্ডার করা পণ্য</h3>
                    <div className="mt-2 space-y-2 text-sm text-gray-600">{order.items.map(item => { const product = catalogProducts.find(catalogItem => catalogItem.slug === item.productSlug); return <div key={item.id} className="flex items-center gap-3 rounded-lg border border-gray-100 p-2">{product ? <ProductImage product={product} sizes="48px" className="size-12 shrink-0 rounded-lg" /> : item.productImage ? <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-[#f7f5f1]"><Image src={item.productImage} alt="" fill sizes="48px" className="object-contain" /></div> : null}<span className="min-w-0 flex-1"><span className="block font-semibold text-gray-800">{item.productName}</span><span className="text-xs text-gray-500">পরিমাণ: {item.quantity}</span></span><span className="shrink-0 font-semibold text-[#167A3C]">{formatPrice(item.unitPrice * item.quantity)}</span></div>; })}</div>
                    <p className="mt-3 border-t border-gray-100 pt-3 text-sm font-bold">পণ্যের মূল্য: {formatPrice(order.subtotal)} · ডেলিভারি: {formatPrice(order.deliveryCharge)} · মোট: <span className="text-[#167A3C]">{formatPrice(order.total || order.subtotal + order.deliveryCharge)}</span> · Cash on Delivery</p>
                    {order.confirmationEmailStatus !== "SENT" && <RetryOrderEmail orderId={order.id} />}
                  </div>
                </details>)}</div> : <div className="py-12 text-center"><LuClipboardList size={42} className="mx-auto text-[#167A3C]" aria-hidden="true" /><p className="mt-4 font-bold">এখনো কোনো অর্ডার নেই</p><p className="mt-2 text-sm text-gray-500">আপনার প্রথম অর্ডারটি এখানে দেখতে পাবেন।</p><Link href="/shop" className={"mt-5 " + buttonClass}>পণ্য দেখুন</Link></div>}
              </section>}
              {id === "cart" && <section className={panelClass}><h2 className="mb-4 text-xl font-bold">আমার কার্ট</h2>{catalogProducts.filter(p => cart[p.id]).map(product => <div key={product.id} className="flex items-center gap-3 border-b border-gray-100 py-3"><ProductImage product={product} sizes="64px" className="size-16 shrink-0 rounded-lg" /><Link href={"/product/" + product.slug} className="min-w-0 flex-1 font-semibold">{product.name}<span className="block text-sm text-gray-500">{cart[product.id]} টি</span></Link><span className="shrink-0 text-sm font-bold text-[#167A3C]">{formatPrice(product.price * cart[product.id])}</span></div>)}{Object.keys(cart).length === 0 && <p className="py-8 text-center text-gray-500">আপনার কার্ট খালি।</p>}<Link href={Object.keys(cart).length ? "/cart" : "/shop"} className={"mt-5 " + buttonClass}>{Object.keys(cart).length ? "কার্ট পরিচালনা করুন" : "পণ্য দেখুন"}</Link></section>}
              {id === "favorites" && <section className={panelClass}><h2 className="mb-5 text-xl font-bold">পছন্দের তালিকা</h2><ProductGrid products={catalogProducts.filter(p => favorites.includes(p.id))} /></section>}
              {id === "support" && <section className={panelClass}><h2 className="text-xl font-bold">কাস্টমার সাপোর্ট</h2><div className="mt-5 grid gap-3 sm:grid-cols-2"><a href={"tel:" + shopConfig.phoneNumber} className="flex items-center gap-3 rounded-xl border border-gray-200 p-4"><LuPhone size={24} className="text-[#167A3C]" /><span>কল করুন<bdi className="block text-sm text-gray-500">{shopConfig.phoneDisplay}</bdi></span></a><a href={shopConfig.messengerUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl border border-gray-200 p-4"><LuMessageCircle size={24} className="text-blue-600" /> মেসেঞ্জারে যোগাযোগ</a></div></section>}
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

function CustomerDetailsForm({ user, addresses }: { user: ProfileUser; addresses: ProfileAddress[] }) {
  const initialState: CustomerDetailsState = {};
  const [state, formAction, pending] = useActionState(saveAddress, initialState);
  const [editing, setEditing] = useState<ProfileAddress | null>(null);
  return (
    <section className={panelClass}>
      <h2 className="text-xl font-bold">ডেলিভারির ঠিকানা</h2>
      <p className="mt-2 text-sm text-gray-500">সংরক্ষিত ঠিকানা পরবর্তী চেকআউটে ব্যবহার করতে পারবেন।</p>
      {addresses.length > 0 && <ul className="mt-5 grid gap-3 md:grid-cols-2">
        {addresses.map(address => <li key={address.id} className={`rounded-xl border p-4 ${address.isDefault ? "border-[#167A3C] bg-[#f4f8f4]" : "border-gray-200"}`}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="font-bold">{address.label}</h3>{address.isDefault && <span className="rounded-full bg-[#e4f1e8] px-2 py-1 text-xs font-semibold text-[#167A3C]">ডিফল্ট</span>}</div><p className="mt-2 text-sm font-semibold">{address.name} · <bdi>{address.phone}</bdi></p><address className="mt-1 not-italic text-sm leading-6 text-gray-600">{address.address}, {address.area}, {address.district}</address></div>
            {address.isDefault && <LuCheck className="shrink-0 text-[#167A3C]" aria-label="ডিফল্ট ঠিকানা" />}
          </div>
          <div className="mt-4 flex flex-wrap gap-2 border-t border-gray-200 pt-3">
            <button type="button" onClick={() => setEditing(address)} className="min-h-10 rounded-lg border border-gray-300 px-3 text-sm font-semibold text-gray-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#167A3C]">সম্পাদনা</button>
            {!address.isDefault && <form action={setDefaultAddress}><input type="hidden" name="addressId" value={address.id} /><button type="submit" className="min-h-10 rounded-lg border border-[#167A3C] px-3 text-sm font-semibold text-[#167A3C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#167A3C]">ডিফল্ট করুন</button></form>}
            <form action={deleteAddress}><input type="hidden" name="addressId" value={address.id} /><button type="submit" aria-label={`${address.label} ঠিকানা মুছুন`} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-red-200 px-3 text-sm font-semibold text-[#a90404] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a90404]"><LuTrash2 size={16} aria-hidden="true" /> মুছুন</button></form>
          </div>
        </li>)}
      </ul>}
      {addresses.length === 0 && (user.address || user.phone) && <p className="mt-4 rounded-lg bg-[#f4f8f4] p-3 text-sm text-gray-600">আপনার পুরোনো ডেলিভারি তথ্য নিচে দেখানো হয়েছে। সংরক্ষণ করলে এটি ঠিকানার তালিকায় যোগ হবে।</p>}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-5">
        <h3 className="font-bold">{editing ? "ঠিকানা সম্পাদনা করুন" : addresses.length ? "নতুন ঠিকানা যোগ করুন" : "ডেলিভারি ঠিকানা যোগ করুন"}</h3>
        {editing ? <button type="button" onClick={() => setEditing(null)} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-gray-300 px-3 text-sm font-semibold text-gray-700"><LuPlus size={16} aria-hidden="true" /> নতুন ঠিকানা</button> : null}
      </div>
      <form key={`${editing?.id ?? "new"}-${addresses.length}-${state.saved ? "saved" : "idle"}`} action={formAction} className="mt-4 space-y-4">
        <input type="hidden" name="addressId" value={editing?.id ?? ""} />
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold">ঠিকানার নাম<input name="label" type="text" required maxLength={40} defaultValue={editing?.label ?? "Home"} autoComplete="off" className={inputClass} /></label>
          <label className="block text-sm font-semibold">পূর্ণ নাম<input name="name" type="text" required minLength={2} maxLength={100} defaultValue={editing?.name ?? (addresses.length === 0 ? user.name ?? "" : "")} autoComplete="name" className={inputClass} /></label>
          <label className="block text-sm font-semibold">মোবাইল নম্বর<input name="phone" type="tel" required maxLength={24} defaultValue={editing?.phone ?? (addresses.length === 0 ? user.phone ?? "" : "")} autoComplete="tel" inputMode="tel" placeholder="01XXXXXXXXX" className={inputClass} /></label>
          <label className="block text-sm font-semibold">জেলা<input name="district" type="text" required minLength={2} maxLength={100} defaultValue={editing?.district ?? (addresses.length === 0 ? user.district ?? "" : "")} autoComplete="address-level1" className={inputClass} /></label>
          <label className="block text-sm font-semibold">এলাকা / উপজেলা<input name="area" type="text" required minLength={2} maxLength={100} defaultValue={editing?.area ?? (addresses.length === 0 ? user.area ?? "" : "")} autoComplete="address-level2" className={inputClass} /></label>
          <label className="block text-sm font-semibold sm:col-span-2">সম্পূর্ণ ঠিকানা<textarea name="address" required minLength={8} maxLength={500} defaultValue={editing?.address ?? (addresses.length === 0 ? user.address ?? "" : "")} autoComplete="street-address" className={`${inputClass} min-h-24`} /></label>
        </div>
        <label className="flex min-h-10 items-center gap-2 text-sm font-semibold"><input type="checkbox" name="isDefault" defaultChecked={editing?.isDefault ?? addresses.length === 0} className="size-4 accent-[#167A3C]" /> এই ঠিকানাটি ডিফল্ট হিসেবে রাখুন</label>
        {state.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-[#a90404]">{state.error}</p>}
        {state.saved && <p role="status" className="text-sm font-semibold text-[#167A3C]">আপনার তথ্য সংরক্ষণ করা হয়েছে।</p>}
        <button className={buttonClass} type="submit" disabled={pending}>{pending ? "সংরক্ষণ হচ্ছে…" : "ঠিকানা সংরক্ষণ করুন"}</button>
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
