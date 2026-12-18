"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { products } from "@/data/products";

type StoreState = {
  deductOrder: (items: { id: string; quantity: number }[]) => void;
  ready: boolean;
  cart: Record<string, number>;
  favorites: string[];
  cartDrawerOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (id: string) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  toggleFavorite: (id: string) => void;
  setQuantity: (id: string, quantity: number) => void;
};

const StoreContext = createContext<StoreState | null>(null);
const productIds = new Set(products.map(product => product.id));

function readCart(): Record<string, number> {
  const saved: unknown = JSON.parse(localStorage.getItem("sumu-cart-v1") ?? "{}");
  if (!saved || typeof saved !== "object" || Array.isArray(saved)) return {};

  return Object.fromEntries(
    Object.entries(saved).filter(([id, quantity]) =>
      productIds.has(id) && Number.isInteger(quantity) && quantity > 0 && quantity <= 99
    )
  );
}

function readFavorites(): string[] {
  const saved: unknown = JSON.parse(localStorage.getItem("sumu-favorites-v1") ?? "[]");
  if (!Array.isArray(saved)) return [];
  return [...new Set(saved.filter((id): id is string => typeof id === "string" && productIds.has(id)))];
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Record<string, number>>({});
  const [favorites, setFavorites] = useState<string[]>([]);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try { setCart(readCart()); } catch { /* Ignore invalid or unavailable browser storage. */ }
      try { setFavorites(readFavorites()); } catch { /* Ignore invalid or unavailable browser storage. */ }
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem("sumu-cart-v1", JSON.stringify(cart));
      localStorage.setItem("sumu-favorites-v1", JSON.stringify(favorites));
    } catch { /* Shopping remains available when browser storage is unavailable. */ }
  }, [cart, favorites, ready]);

  const actions = useMemo(() => ({
    openCart: () => setCartDrawerOpen(true),
    closeCart: () => setCartDrawerOpen(false),
    addToCart: (id: string) => {
      if (!productIds.has(id)) return;
      setCart(current => ({ ...current, [id]: Math.min((current[id] ?? 0) + 1, 99) }));
    },
    removeFromCart: (id: string) => setCart(current => {
      const next = { ...current };
      delete next[id];
      return next;
    }),
    clearCart: () => setCart({}),
    deductOrder: (items: { id: string; quantity: number }[]) => setCart(current => {
      const next = { ...current };
      for (const { id, quantity } of items) {
        const remaining = (next[id] ?? 0) - quantity;
        if (remaining > 0) next[id] = remaining;
        else delete next[id];
      }
      return next;
    }),
    toggleFavorite: (id: string) => {
      if (!productIds.has(id)) return;
      setFavorites(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]);
    },
    setQuantity: (id: string, quantity: number) => {
      if (!productIds.has(id) || !Number.isInteger(quantity)) return;
      setCart(current => {
        if (quantity < 1) {
          const next = { ...current };
          delete next[id];
          return next;
        }
        return { ...current, [id]: Math.min(quantity, 99) };
      });
    },
  }), []);

  const value = useMemo(() => ({ ready, cart, favorites, cartDrawerOpen, ...actions }), [ready, cart, favorites, cartDrawerOpen, actions]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore must be used inside StoreProvider");
  return store;
}
