"use client";

import { useActionState, useEffect, useRef } from "react";
import Link from "next/link";
import { LuCircleCheck, LuShieldCheck } from "react-icons/lu";
import type { Product } from "@/data/products";
import { formatPrice } from "@/data/products";
import { useStore } from "@/components/store-provider";
import { createCodOrder, type CheckoutActionState } from "@/app/checkout/actions";
import { useRouter } from "next/navigation";

const fieldClass = "mt-2 w-full rounded-xl border px-4 py-3 font-normal outline-none focus:ring-2";
const initialState: CheckoutActionState = {};
type CheckoutFieldName = keyof NonNullable<CheckoutActionState["fieldErrors"]>;

export function CheckoutForm({ directProduct, defaultEmail = "", defaultDetails, requestKey }: { directProduct?: Product; defaultEmail?: string; defaultDetails?: { name: string | null; phone: string | null; district: string | null; area: string | null; address: string | null }; requestKey: string }) {
  const { cart, catalogProducts, catalogLoading, deductOrder, ready } = useStore();
  const handled = useRef("");
  const router = useRouter();
  const [state, formAction, pending] = useActionState(createCodOrder, initialState);
  useEffect(() => {
    const receipt = state.success;
    if (!ready || !receipt || handled.current === receipt.orderId) return;
    handled.current = receipt.orderId;
    deductOrder(receipt.items);
    if (receipt.accountOrder) router.replace("/checkout/complete?order=" + encodeURIComponent(receipt.orderId));
  }, [ready, state.success, deductOrder, router]);
  useEffect(() => {
    if (!state.fieldErrors) return;
    const firstInvalidField = document.querySelector<HTMLElement>('input[aria-invalid="true"], textarea[aria-invalid="true"]');
    firstInvalidField?.focus({ preventScroll: true });
    firstInvalidField?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [state.fieldErrors]);
  const getFieldClass = (field: CheckoutFieldName) => `${fieldClass} ${state.fieldErrors?.[field] ? "border-[#a90404] focus:border-[#a90404] focus:ring-[#a90404]/10" : "border-gray-200 focus:border-[#167A3C] focus:ring-[#167A3C]/10"}`;
  const fieldError = (field: CheckoutFieldName) => state.fieldErrors?.[field] ? <span id={`${field}-error`} className="mt-1 block text-xs font-normal text-[#a90404]">{state.fieldErrors[field]}</span> : null;
  const items = directProduct
    ? [{ product: directProduct, quantity: 1 }]
    : Object.entries(cart).map(([id, quantity]) => ({ product: catalogProducts.find((item) => item.id === id), quantity })).filter((item): item is { product: Product; quantity: number } => Boolean(item.product));
  const total = items.reduce((sum, item) => sum + item.product!.price * item.quantity, 0);
  const orderItems = items.map(({ product, quantity }) => ({ id: product!.id, quantity }));

  if (state.success) {
    return (
      <main className="mx-auto flex min-h-[70vh] max-w-2xl items-center justify-center px-4 py-12">
        <section className="w-full rounded-3xl border border-[#e3e8e2] bg-white p-7 text-center shadow-sm sm:p-10">
          <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-[#e5efe9] text-[#167A3C]"><LuCircleCheck size={36} aria-hidden="true" /></span>
          <h1 className="mt-5 text-2xl font-extrabold text-[#167A3C]">অর্ডার নেওয়া হয়েছে</h1>
          <p className="mt-2 text-sm leading-6 text-gray-600">লগইন ছাড়াই আপনার Cash on Delivery অর্ডারটি সম্পন্ন হয়েছে। ডেলিভারির সময় পণ্যের মূল্য পরিশোধ করবেন।</p>
          <div className="mt-6 rounded-2xl bg-[#f6f8f5] p-5 text-left">
            <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-semibold">অর্ডার নম্বর</span><span className="break-all font-mono text-sm">{state.success.orderId}</span></div>
            <div className="mt-3 flex items-center justify-between gap-3 border-t border-gray-200 pt-3"><span className="font-semibold">মোট · Cash on Delivery</span><strong className="text-[#167A3C]">{formatPrice(state.success.total)}</strong></div>
          </div>
          <p role="status" className={`mt-4 text-sm ${state.success.emailSent ? "text-[#167A3C]" : "text-[#a90404]"}`}>
            {state.success.emailSent ? "অর্ডার নিশ্চিতকরণ ইমেইলে পাঠানো হয়েছে।" : "অর্ডার হয়েছে, তবে নিশ্চিতকরণ ইমেইল পাঠানো যায়নি। সহায়তার জন্য আমাদের সঙ্গে যোগাযোগ করুন।"}
          </p>
          <Link href="/shop" className="mt-6 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#167A3C] px-6 py-3 font-bold text-white">কেনাকাটা চালিয়ে যান</Link>
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-[70vh] max-w-6xl px-4 py-10 sm:px-6">
      {!directProduct && (!ready || catalogLoading) ? <div role="status" className="mt-8 rounded-2xl bg-white p-8 text-gray-600">কার্টের পণ্য যাচাই করা হচ্ছে…</div> : !items.length ? <div className="mt-8 rounded-2xl bg-white p-8">কার্ট খালি। <Link className="font-bold text-[#167A3C]" href="/shop">পণ্য দেখুন</Link></div> : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
          <form action={formAction} className="space-y-5 rounded-3xl bg-white p-6 sm:p-8">
            <input type="hidden" name="items" value={JSON.stringify(orderItems)} />
            <input type="hidden" name="requestKey" value={requestKey} />
            <h2 className="text-xl font-bold">যোগাযোগ ও ডেলিভারির তথ্য</h2>
            {state.error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-[#a90404]">{state.error}</p>}
            <label className="block text-sm font-semibold">আপনার নাম<input required name="name" minLength={2} maxLength={100} defaultValue={defaultDetails?.name ?? ""} autoComplete="name" placeholder="নাম লিখুন" className={getFieldClass("name")} aria-invalid={Boolean(state.fieldErrors?.name)} aria-describedby={state.fieldErrors?.name ? "name-error" : undefined} />{fieldError("name")}</label>
            <label className="block text-sm font-semibold">ইমেইল ঠিকানা<input required name="email" type="email" defaultValue={defaultEmail} maxLength={254} autoComplete="email" placeholder="name@example.com" className={getFieldClass("email")} aria-invalid={Boolean(state.fieldErrors?.email)} aria-describedby={state.fieldErrors?.email ? "email-error" : undefined} />{fieldError("email")}<span className="mt-1 block text-xs font-normal text-gray-500">অর্ডারের তথ্য এই ইমেইলে পাঠানো হবে।</span></label>
            <label className="block text-sm font-semibold">মোবাইল নম্বর<input required name="phone" type="tel" defaultValue={defaultDetails?.phone ?? ""} autoComplete="tel" inputMode="tel" maxLength={24} placeholder="01XXXXXXXXX" className={getFieldClass("phone")} aria-invalid={Boolean(state.fieldErrors?.phone)} aria-describedby={state.fieldErrors?.phone ? "phone-error" : undefined} />{fieldError("phone")}</label>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block text-sm font-semibold">জেলা<input required name="district" minLength={2} maxLength={100} defaultValue={defaultDetails?.district ?? ""} autoComplete="address-level1" placeholder="আপনার জেলা" className={getFieldClass("district")} aria-invalid={Boolean(state.fieldErrors?.district)} aria-describedby={state.fieldErrors?.district ? "district-error" : undefined} />{fieldError("district")}</label>
              <label className="block text-sm font-semibold">এলাকা<input required name="area" minLength={2} maxLength={100} defaultValue={defaultDetails?.area ?? ""} autoComplete="address-level2" placeholder="আপনার এলাকা" className={getFieldClass("area")} aria-invalid={Boolean(state.fieldErrors?.area)} aria-describedby={state.fieldErrors?.area ? "area-error" : undefined} />{fieldError("area")}</label>
            </div>
            <label className="block text-sm font-semibold">সম্পূর্ণ ঠিকানা<textarea required name="address" minLength={8} maxLength={500} defaultValue={defaultDetails?.address ?? ""} autoComplete="street-address" placeholder="বাড়ি, রোড, এলাকা" className={`${getFieldClass("address")} min-h-24`} aria-invalid={Boolean(state.fieldErrors?.address)} aria-describedby={state.fieldErrors?.address ? "address-error" : undefined} />{fieldError("address")}</label>
            <label className="block text-sm font-semibold">অর্ডার নোট<textarea name="notes" maxLength={500} className={`${fieldClass} min-h-20`} /></label>
            <div className="flex items-start gap-3 rounded-xl bg-[#e5efe9] p-4 text-sm text-[#167A3C]"><LuShieldCheck className="mt-0.5 shrink-0" size={19} /><span><strong>Cash on Delivery</strong><br />অর্ডার করতে login লাগবে না। পণ্য হাতে পেয়ে মূল্য পরিশোধ করুন।</span></div>
            <button disabled={pending} className="w-full rounded-xl bg-[#167A3C] px-4 py-4 font-bold text-white disabled:cursor-wait disabled:opacity-70">{pending ? "অর্ডার তৈরি হচ্ছে…" : "অর্ডার করুন"}</button>
            <p className="text-xs leading-5 text-gray-400">আপনার কার্টের দাম সার্ভারে পুনরায় যাচাই করে সংরক্ষণ করা হবে। কোনো অনলাইন পেমেন্ট নেই।</p>
          </form>
          <aside className="h-fit rounded-3xl bg-white p-6">
            <h2 className="text-xl font-bold">অর্ডারের সারাংশ</h2>
            {items.map(({ product, quantity }) => <div key={product!.id} className="mt-4 flex justify-between gap-4 text-sm"><span>{product!.name} × {quantity}</span><span>{formatPrice(product!.price * quantity)}</span></div>)}
            <div className="my-5 border-t" />
            <div className="flex justify-between"><span>পণ্যের মূল্য</span><strong>{formatPrice(total)}</strong></div>
            <div className="mt-3 flex justify-between text-sm text-gray-500"><span>ডেলিভারি</span><span>অর্ডারে নিশ্চিত হবে</span></div>
            <p className="mt-5 text-xs leading-5 text-gray-400">নমুনা catalog price। আসল মোট অর্ডার নিশ্চিতের সময় জানানো হবে।</p>
          </aside>
        </div>
      )}
    </main>
  );
}
