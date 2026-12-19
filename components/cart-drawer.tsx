"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { LuStore, LuClipboardCheck, LuLoaderCircle, LuMinus, LuPlus, LuShoppingBag, LuShoppingCart, LuTrash2, LuX } from "react-icons/lu";
import { formatPrice } from "@/data/products";
import { useStore } from "@/components/store-provider";
import { ProductImage } from "@/components/product-image";

export function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { cart, catalogLoading, catalogProducts, removeFromCart, clearCart, setQuantity } = useStore();
  const panelRef = useRef<HTMLElement>(null);
  const items = Object.entries(cart).map(([id, quantity]) => ({ product: catalogProducts.find(item => item.id === id), quantity })).filter(item => item.product);
  const subtotal = items.reduce((sum, item) => sum + item.product!.price * item.quantity, 0);
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const previousFocus = document.activeElement;
    panelRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const controls = Array.from(panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), [tabindex="0"]'));
      const first = controls.at(0);
      const last = controls.at(-1);
      if (event.shiftKey && (document.activeElement === first || document.activeElement === panelRef.current)) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener("keydown", onKeyDown); if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus(); };
  }, [open, onClose]);
  if (!open) return null;
  return createPortal(<div className="fixed inset-0 z-[90] bg-black/35" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <aside ref={panelRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="cart-drawer-title" className="cart-drawer__panel fixed inset-y-0 right-0 z-[91] flex w-full max-w-md flex-col overflow-hidden bg-white shadow-2xl outline-none">
      <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 sm:px-6"><div className="flex items-center gap-3"><h2 id="cart-drawer-title" className="text-xl font-extrabold text-[#167A3C]">আপনার কার্ট</h2><span className="rounded-full bg-[#f0f5f0] px-2.5 py-1 text-xs font-semibold text-gray-500">{totalQuantity} টি পণ্য</span></div><div className="flex items-center gap-2">{totalQuantity>0&&<button onClick={clearCart} aria-label="কার্টের সব পণ্য মুছুন" title="সব পণ্য মুছুন" className="flex h-10 items-center justify-center gap-1 rounded-xl px-2 text-xs font-semibold text-red-600"><LuTrash2 size={16}/><span className="hidden sm:inline">সব মুছুন</span></button>}<button onClick={onClose} aria-label="কার্ট বন্ধ করুন" className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 text-gray-700"><LuX size={20}/></button></div></div>
      {catalogLoading ? <div role="status" className="flex flex-1 items-center justify-center gap-3 text-sm text-gray-500"><LuLoaderCircle className="animate-spin text-[#167A3C]" size={22}/>কার্টের পণ্য লোড হচ্ছে…</div> : !items.length ? <div className="flex flex-1 flex-col items-center justify-center bg-gradient-to-b from-[#f7fbf7] via-white to-white px-7 text-center"><div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-[#dceade] bg-[#edf6ee] text-[#167A3C]"><LuShoppingBag size={38} strokeWidth={1.6}/><span className="absolute right-1 top-1 h-3 w-3 rounded-full border-2 border-white bg-[#e85f4a]"/></div><p className="mt-6 text-xl font-extrabold text-gray-900">আপনার কার্ট খালি</p><p className="mt-2 max-w-[250px] text-sm leading-6 text-gray-500">পছন্দের পণ্য খুঁজে কার্টে যোগ করুন। অর্ডার করতে পারবেন Cash on Delivery-এ।</p><Link href="/shop" onClick={onClose} className="mt-6 flex w-full max-w-[250px] items-center justify-center gap-2 rounded-xl bg-[#167A3C] px-5 py-3.5 text-sm font-bold text-white"><LuStore size={18} aria-hidden="true"/> সকল পণ্য দেখুন</Link></div> : <>
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain bg-[#f8faf7] px-5 py-5 sm:px-6">{items.map(({ product, quantity }) => <article key={product!.id} className="flex gap-3 rounded-2xl border border-[#e8ece7] bg-white p-3 shadow-sm"><ProductImage product={product!} sizes="80px" className="size-20 shrink-0 rounded-xl text-3xl"/><div className="min-w-0 flex-1"><Link onClick={onClose} href={`/product/${product!.slug}`} className="line-clamp-2 text-sm font-bold text-gray-800">{product!.name}</Link><p className="mt-1 text-sm font-bold text-[#167A3C]">{formatPrice(product!.price)}</p><div className="mt-2 flex items-center gap-2"><button onClick={() => setQuantity(product!.id, quantity - 1)} aria-label="পরিমাণ কমান" className="flex h-7 w-7 items-center justify-center rounded-lg border border-gray-200"><LuMinus size={14}/></button><span className="min-w-5 text-center text-sm">{quantity}</span><button onClick={() => setQuantity(product!.id, quantity + 1)} aria-label="পরিমাণ বাড়ান" className="flex h-7 w-7 items-center justify-center rounded-lg border border-gray-200"><LuPlus size={14}/></button><button onClick={() => removeFromCart(product!.id)} aria-label={`${product!.name} সরিয়ে দিন`} className="ml-auto flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:text-red-600"><LuTrash2 size={16}/></button></div></div></article>)}</div>
        <div className="shrink-0 border-t border-gray-100 bg-white px-5 py-5 shadow-[0_-8px_24px_rgba(20,40,25,0.04)] sm:px-6"><div className="flex justify-between text-sm text-gray-600"><span>পণ্যের মূল্য</span><span>{formatPrice(subtotal)}</span></div><div className="mt-2 flex justify-between text-sm text-gray-500"><span>ডেলিভারি চার্জ</span><span>অর্ডারে নিশ্চিত হবে</span></div><div className="my-4 border-t border-gray-100"/><div className="flex items-center justify-between font-extrabold"><span>সাবটোটাল</span><span className="text-[#167A3C]">{formatPrice(subtotal)}</span></div><div className="mt-4 grid grid-cols-2 gap-3"><Link href="/cart" onClick={onClose} className="flex items-center justify-center gap-2 rounded-xl border border-[#167A3C] px-3 py-3.5 text-sm font-bold text-[#167A3C]"><LuShoppingCart size={18} aria-hidden="true"/>কার্ট দেখুন</Link><Link href="/checkout" onClick={onClose} className="flex items-center justify-center gap-2 rounded-xl bg-[#167A3C] px-3 py-3.5 text-sm font-bold text-white"><LuClipboardCheck size={18} aria-hidden="true"/>অর্ডার করুন</Link></div><p className="mt-3 text-center text-xs text-gray-500">Cash on Delivery · অনলাইন পেমেন্ট নেই</p></div>
      </>}
    </aside>
  </div>, document.body);
}







