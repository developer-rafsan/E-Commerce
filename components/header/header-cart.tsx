"use client";

import { LuShoppingBag, LuShoppingCart } from "react-icons/lu";
import { CartDrawer } from "@/components/cart-drawer";
import { useStore } from "@/components/store-provider";
import { formatPrice, products } from "@/data/products";
import { HeaderCountBadge } from "./header-count-badge";

const productPrices = new Map(products.map(product => [product.id, product.price]));

export function HeaderCart() {
  const { cart, cartDrawerOpen, openCart, closeCart } = useStore();
  let count = 0;
  let subtotal = 0;

  for (const [id, quantity] of Object.entries(cart)) {
    count += quantity;
    subtotal += (productPrices.get(id) ?? 0) * quantity;
  }

  const displayPrice = count ? formatPrice(subtotal) : "৳ 00.00";

  return (
    <>
      <button type="button" onClick={openCart} aria-haspopup="dialog" aria-expanded={cartDrawerOpen} aria-label={`কার্ট খুলুন, ${count} টি পণ্য, মোট ${displayPrice}`} data-component="site-header__cart" className="relative flex h-11 items-center gap-2 rounded-xl border border-[#dce8df] bg-white px-3 text-[#167A3C] sm:rounded-2xl sm:border-0 sm:bg-[#e4f0e6]">
        <LuShoppingCart size={22} strokeWidth={1.9} className="sm:hidden" aria-hidden="true" />
        <LuShoppingBag size={22} strokeWidth={1.9} className="hidden sm:block" aria-hidden="true" />
        <span className="hidden whitespace-nowrap text-base font-bold sm:inline">{displayPrice}</span>
        <HeaderCountBadge count={count} />
      </button>
      {cartDrawerOpen && <CartDrawer open={cartDrawerOpen} onClose={closeCart} />}
    </>
  );
}
