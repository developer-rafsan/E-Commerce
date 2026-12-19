"use client";

import { LuShoppingBag } from "react-icons/lu";
import { CartDrawer } from "@/components/cart-drawer";
import { useStore } from "@/components/store-provider";
import { formatPrice } from "@/data/products";
import { HeaderCountBadge } from "./header-count-badge";

export function HeaderCart() {
  const { cart, catalogProducts, cartDrawerOpen, openCart, closeCart } = useStore();
  const productPrices = new Map(catalogProducts.map(product => [product.id, product.price]));
  let count = 0;
  let subtotal = 0;

  for (const [id, quantity] of Object.entries(cart)) {
    count += quantity;
    subtotal += (productPrices.get(id) ?? 0) * quantity;
  }

  const displayPrice = count ? formatPrice(subtotal) : "৳ 00.00";

  return (
    <>
      <button type="button" onClick={openCart} aria-haspopup="dialog" aria-expanded={cartDrawerOpen} aria-label={`কার্ট খুলুন, ${count} টি পণ্য, মোট ${displayPrice}`} data-component="site-header__cart" className="relative flex h-11 items-center gap-2 rounded-2xl bg-[#e4f0e6] px-3 text-[#167A3C]">
        <LuShoppingBag size={22} strokeWidth={1.9} />
        <span className="whitespace-nowrap text-base font-bold">{displayPrice}</span>
        <HeaderCountBadge count={count} />
      </button>
      {cartDrawerOpen && <CartDrawer open={cartDrawerOpen} onClose={closeCart} />}
    </>
  );
}
