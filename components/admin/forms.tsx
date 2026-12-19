"use client";

import { useActionState } from "react";
import { adjustInventory, saveBrand, saveCategory, saveDeliveryRule, saveProduct, type AdminFormState } from "@/app/admin/actions";

const input = "mt-1 min-h-11 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#167A3C] focus:ring-2 focus:ring-[#167A3C]/10";
const button = "inline-flex min-h-11 items-center justify-center rounded-lg bg-[#167A3C] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-60";
const initial: AdminFormState = {};

function Feedback({ state }: { state: AdminFormState }) {
  if (state.error) return <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{state.error}</p>;
  if (state.saved) return <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-800">তথ্য সংরক্ষণ করা হয়েছে।</p>;
  return null;
}

type SelectOption = { id: string; name: string };
type ProductValue = {
  id: string;
  name: string;
  slug: string;
  shortDescription: string | null;
  description: string;
  price: number;
  salePrice: number | null;
  sku: string | null;
  status: string;
  featured: boolean;
  categoryId: string;
  additionalCategoryIds?: string[];
  brandId: string;
  image: string;
  stock: number;
  lowStockThreshold: number;
};

export function ProductForm({ product, categories, brands }: { product?: ProductValue; categories: SelectOption[]; brands: SelectOption[] }) {
  const [state, action, pending] = useActionState(saveProduct, initial);
  return <form action={action} className="grid gap-4 rounded-2xl border border-[#e3e8e2] bg-white p-5 sm:grid-cols-2 sm:p-6">
    {product && <input type="hidden" name="id" value={product.id} />}
    <label className="text-sm font-semibold">পণ্যের নাম<input className={input} name="name" required minLength={2} maxLength={180} defaultValue={product?.name} /></label>
    <label className="text-sm font-semibold">Slug<input className={input} name="slug" maxLength={180} defaultValue={product?.slug} placeholder="নাম থেকে স্বয়ংক্রিয় হবে" /></label>
    <label className="text-sm font-semibold">ক্যাটাগরি<select className={input} name="categoryId" required defaultValue={product?.categoryId ?? ""}><option value="" disabled>নির্বাচন করুন</option>{categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
    <label className="text-sm font-semibold">অতিরিক্ত ক্যাটাগরি (একাধিক নির্বাচন)<select className={`${input} min-h-24`} name="additionalCategoryIds" multiple defaultValue={product?.additionalCategoryIds ?? []}>{categories.filter((item) => item.id !== product?.categoryId).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
    <label className="text-sm font-semibold">ব্র্যান্ড<select className={input} name="brandId" required defaultValue={product?.brandId ?? ""}><option value="" disabled>নির্বাচন করুন</option>{brands.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
    <label className="text-sm font-semibold">নিয়মিত দাম (৳)<input className={input} name="price" type="number" required min={1} max={5_000_000} step={1} defaultValue={product?.price} /></label>
    <label className="text-sm font-semibold">অফার দাম (ঐচ্ছিক)<input className={input} name="salePrice" type="number" min={1} max={5_000_000} step={1} defaultValue={product?.salePrice ?? ""} /></label>
    <label className="text-sm font-semibold">SKU (ঐচ্ছিক)<input className={input} name="sku" maxLength={80} defaultValue={product?.sku ?? ""} /></label>
    <label className="text-sm font-semibold">ছবির path<input className={input} name="image" maxLength={200} defaultValue={product?.image} placeholder="/images/products/item.webp" /><span className="mt-1 block text-xs font-normal text-gray-500">ফাইল আগে public/images/products-এ যোগ করুন।</span></label>
    <label className="text-sm font-semibold sm:col-span-2">সংক্ষিপ্ত বিবরণ<input className={input} name="shortDescription" maxLength={300} defaultValue={product?.shortDescription ?? ""} /></label>
    <label className="text-sm font-semibold sm:col-span-2">বিস্তারিত বিবরণ<textarea className={`${input} min-h-28`} name="description" required minLength={5} maxLength={5000} defaultValue={product?.description} /></label>
    {product ? <label className="text-sm font-semibold">বর্তমান স্টক<input className={`${input} bg-gray-50`} type="number" readOnly value={product.stock} /><span className="mt-1 block text-xs font-normal text-gray-500">স্টক পরিবর্তন করুন ইনভেন্টরি পেজ থেকে।</span></label> : <label className="text-sm font-semibold">প্রাথমিক স্টক<input className={input} name="stock" type="number" required min={0} max={1_000_000} step={1} defaultValue={0} /></label>}
    <label className="text-sm font-semibold">কম স্টক সতর্কসীমা<input className={input} name="lowStockThreshold" type="number" min={0} max={1_000_000} step={1} defaultValue={product?.lowStockThreshold ?? 5} /></label>
    <label className="text-sm font-semibold">অবস্থা<select className={input} name="status" defaultValue={product?.status ?? "DRAFT"}><option value="DRAFT">Draft</option><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option><option value="ARCHIVED">Archived</option></select></label>
    <label className="flex min-h-11 items-center gap-2 text-sm font-semibold"><input type="checkbox" name="featured" defaultChecked={product?.featured} className="size-4 accent-[#167A3C]" /> হোমপেজে দেখান</label>
    <div className="space-y-2 sm:col-span-2"><Feedback state={state} /><button className={button} type="submit" disabled={pending}>{pending ? "সংরক্ষণ হচ্ছে…" : product ? "পণ্য আপডেট করুন" : "পণ্য তৈরি করুন"}</button></div>
  </form>;
}

export function CategoryForm({ category }: { category?: { id: string; name: string; slug: string; description: string | null; image: string | null; sortOrder: number } }) {
  const [state, action, pending] = useActionState(saveCategory, initial);
  return <form action={action} className="grid gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:grid-cols-2">
    {category && <input type="hidden" name="id" value={category.id} />}
    <label className="text-sm font-semibold">নাম<input className={input} name="name" required minLength={2} maxLength={120} defaultValue={category?.name} /></label>
    <label className="text-sm font-semibold">Slug<input className={input} name="slug" maxLength={120} defaultValue={category?.slug} placeholder="নাম থেকে স্বয়ংক্রিয় হবে" /></label>
    <label className="text-sm font-semibold">ছবি path<input className={input} name="image" maxLength={200} defaultValue={category?.image ?? ""} /></label>
    <label className="text-sm font-semibold">ক্রম<input className={input} name="sortOrder" type="number" min={0} max={100000} defaultValue={category?.sortOrder ?? 0} /></label>
    <label className="text-sm font-semibold sm:col-span-2">বিবরণ<input className={input} name="description" maxLength={1000} defaultValue={category?.description ?? ""} /></label>
    <div className="space-y-2 sm:col-span-2"><Feedback state={state} /><button className={button} type="submit" disabled={pending}>{pending ? "সংরক্ষণ হচ্ছে…" : category ? "ক্যাটাগরি আপডেট" : "ক্যাটাগরি যোগ করুন"}</button></div>
  </form>;
}

export function BrandForm({ brand }: { brand?: { id: string; name: string; slug: string; description: string | null; image: string | null } }) {
  const [state, action, pending] = useActionState(saveBrand, initial);
  return <form action={action} className="grid gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:grid-cols-2">
    {brand && <input type="hidden" name="id" value={brand.id} />}
    <label className="text-sm font-semibold">নাম<input className={input} name="name" required minLength={2} maxLength={120} defaultValue={brand?.name} /></label>
    <label className="text-sm font-semibold">Slug<input className={input} name="slug" maxLength={120} defaultValue={brand?.slug} placeholder="নাম থেকে স্বয়ংক্রিয় হবে" /></label>
    <label className="text-sm font-semibold">Logo path<input className={input} name="image" maxLength={200} defaultValue={brand?.image ?? ""} /></label>
    <label className="text-sm font-semibold">বিবরণ<input className={input} name="description" maxLength={1000} defaultValue={brand?.description ?? ""} /></label>
    <div className="space-y-2 sm:col-span-2"><Feedback state={state} /><button className={button} type="submit" disabled={pending}>{pending ? "সংরক্ষণ হচ্ছে…" : brand ? "ব্র্যান্ড আপডেট" : "ব্র্যান্ড যোগ করুন"}</button></div>
  </form>;
}

export function DeliveryRuleForm() {
  const [state, action, pending] = useActionState(saveDeliveryRule, initial);
  return <form action={action} className="grid gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-3">
    <label className="text-sm font-semibold">রুলের নাম<input className={input} name="name" required minLength={2} maxLength={100} /></label>
    <label className="text-sm font-semibold">জেলা (ঐচ্ছিক)<input className={input} name="district" maxLength={100} /></label>
    <label className="text-sm font-semibold">এলাকা (ঐচ্ছিক)<input className={input} name="area" maxLength={100} /></label>
    <label className="text-sm font-semibold">ডেলিভারি চার্জ<input className={input} name="deliveryCharge" type="number" required min={0} max={5_000_000} /></label>
    <label className="text-sm font-semibold">এত টাকার পর ফ্রি (ঐচ্ছিক)<input className={input} name="freeOverSubtotal" type="number" min={1} max={5_000_000} /></label>
    <label className="text-sm font-semibold">Priority<input className={input} name="priority" type="number" min={0} max={100000} defaultValue={0} /></label>
    <div className="space-y-2 sm:col-span-2 lg:col-span-3"><Feedback state={state} /><button className={button} disabled={pending}>{pending ? "সংরক্ষণ হচ্ছে…" : "ডেলিভারি রুল যোগ করুন"}</button></div>
  </form>;
}

export function InventoryForm({ productId, quantity, threshold }: { productId: string; quantity: number; threshold: number }) {
  const [state, action, pending] = useActionState(adjustInventory, initial);
  return <form action={action} className="flex flex-wrap items-end gap-2">
    <input type="hidden" name="productId" value={productId} />
    <label className="text-xs font-semibold">স্টক<input className={`${input} w-28`} type="number" name="quantity" min={0} max={1_000_000} required defaultValue={quantity} /></label>
    <label className="text-xs font-semibold">সতর্কসীমা<input className={`${input} w-28`} type="number" name="lowStockThreshold" min={0} max={1_000_000} defaultValue={threshold} /></label>
    <button className={button} disabled={pending}>আপডেট</button>
    {state.error && <span role="alert" className="text-sm text-red-700">{state.error}</span>}
    {state.saved && <span role="status" className="text-sm text-green-800">সংরক্ষিত</span>}
  </form>;
}
