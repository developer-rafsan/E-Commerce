"use client";

import Link from "next/link";
import { memo, useState } from "react";
import { LuHeart, LuShoppingCart, LuClipboardCheck, LuLoaderCircle } from "react-icons/lu";
import { type Product, formatPrice } from "@/data/products";
import { useStore } from "@/components/store-provider";
import { ProductImage } from "@/components/product-image";

export function ProductCard({ product }: { product: Product }) {
  const { favorites, cart, toggleFavorite, addToCart } = useStore();
  return <ProductCardView product={product} liked={favorites.includes(product.id)} quantity={cart[product.id] ?? 0} toggleFavorite={toggleFavorite} addToCart={addToCart} />;
}

type ProductCardViewProps = {
  product: Product;
  liked: boolean;
  quantity: number;
  toggleFavorite: (id: string) => void;
  addToCart: (id: string, availableStock?: number) => void;
};

const ProductCardView = memo(function ProductCardView({ product, liked, quantity, toggleFavorite, addToCart }: ProductCardViewProps) {
  const [adding, setAdding] = useState(false);
  const href = `/product/${product.slug}`;
  const discount = product.oldPrice && product.oldPrice > product.price
    ? Math.round((1 - product.price / product.oldPrice) * 100)
    : 0;
  const handleAddToCart = () => {
    if (adding || quantity >= 99) return;
    setAdding(true);
    addToCart(product.id, product.stock);
    window.setTimeout(() => setAdding(false), 550);
  };

  return (
    <article data-component="product-card" className="group flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-[#e3e8e2] bg-white transition-shadow hover:shadow-md">
      <div data-component="product-card__media" className="relative">
        <Link href={href} aria-label={`${product.name} বিস্তারিত`} className="block">
          <ProductImage product={product} sizes="(min-width: 1280px) 300px, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw" className="aspect-square w-full text-5xl" />
        </Link>
        {discount > 0 && (
          <span data-component="product-card__discount" className="absolute left-2 top-2 rounded-md bg-[#a90404] px-2 py-1 text-[11px] font-bold text-white sm:left-3 sm:top-3">
            {discount}% ছাড়
          </span>
        )}
        <button
          type="button"
          onClick={() => toggleFavorite(product.id)}
          aria-label={liked ? "পছন্দ থেকে সরান" : "পছন্দে রাখুন"}
          aria-pressed={liked}
          data-component="product-card__favorite"
          className={`absolute right-2 top-2 flex size-10 items-center justify-center rounded-full border border-white/80 bg-white/95 shadow-sm sm:right-3 sm:top-3 ${liked ? "text-[#a90404]" : "text-gray-500"}`}
        >
          <LuHeart size={19} fill={liked ? "currentColor" : "none"} strokeWidth={1.9} />
        </button>
      </div>

      <div data-component="product-card__content" className="flex flex-1 flex-col p-3 sm:p-3.5">
        <p className="truncate text-[11px] font-medium text-gray-500">{product.brand}</p>
        <Link href={href} title={product.name} className="mt-1 line-clamp-2 text-sm font-semibold leading-5 text-gray-900 sm:text-[15px]">
          {product.name}
        </Link>
        <div data-component="product-card__price" className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="text-lg font-bold leading-tight text-[#a90404]">{formatPrice(product.price)}</span>
          {discount > 0 && product.oldPrice && <del className="text-xs text-gray-500">{formatPrice(product.oldPrice)}</del>}
        </div>

        <div data-component="product-card__actions" className="mt-auto grid gap-2 pt-3">
        <button type="button" onClick={handleAddToCart} disabled={adding || product.stock === 0 || quantity >= Math.min(product.stock ?? 99, 99)} aria-busy={adding} aria-label={adding ? `${product.name} কার্টে যোগ হচ্ছে` : `${product.name} কার্টে যোগ করুন${quantity ? `, কার্টে ${quantity} টি আছে` : ""}`} className="flex min-h-11 items-center justify-center gap-1.5 rounded-lg bg-[#167A3C] px-1.5 py-2 text-xs font-semibold text-white disabled:opacity-70 sm:gap-2 sm:text-sm">
            <span className="relative shrink-0">
              {adding ? <LuLoaderCircle size={17} aria-hidden="true" className="animate-spin" /> : <LuShoppingCart size={17} aria-hidden="true" />}
              {quantity > 0 && <span aria-hidden="true" className="absolute -right-1.5 -top-2.5 rounded-full bg-white px-1 text-[9px] font-bold leading-4 text-[#167A3C]">{quantity}</span>}
            </span>
            <span>{product.stock === 0 ? "স্টক নেই" : adding ? "যোগ হচ্ছে..." : "কার্টে যোগ করুন"}</span>
            <span aria-live="polite" className="sr-only">{quantity > 0 ? `কার্টে ${quantity} টি আছে` : ""}</span>
          </button>
          <Link prefetch={false} href={`/checkout?product=${encodeURIComponent(product.slug)}`} className="flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-[#a90404] px-2 py-2 text-xs font-semibold text-[#a90404] sm:text-sm">
            <LuClipboardCheck size={17} aria-hidden="true" /> অর্ডার করুন
          </Link>
        </div>
      </div>
    </article>
  );
});
