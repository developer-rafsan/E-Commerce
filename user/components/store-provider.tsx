"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { Product } from "@/data/products";

type StoreState = {
  deductOrder: (items: { id: string; quantity: number }[]) => void;
  ready: boolean;
  catalogLoading: boolean;
  catalogProducts: Product[];
  cart: Record<string, number>;
  favorites: string[];
  cartDrawerOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (id: string, availableStock?: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  toggleFavorite: (id: string) => void;
  setQuantity: (id: string, quantity: number) => void;
};

const StoreContext = createContext<StoreState | null>(null);
function readCart(): Record<string, number> {
  const saved: unknown = JSON.parse(localStorage.getItem("sumu-cart-v1") ?? "{}");
  if (!saved || typeof saved !== "object" || Array.isArray(saved)) return {};

  return Object.fromEntries(
    Object.entries(saved).filter(([id, quantity]) =>
      /^[a-zA-Z0-9_-]{1,80}$/.test(id) && Number.isInteger(quantity) && quantity > 0 && quantity <= 99
    )
  );
}

function readFavorites(): string[] {
  const saved: unknown = JSON.parse(localStorage.getItem("sumu-favorites-v1") ?? "[]");
  if (!Array.isArray(saved)) return [];
  return [...new Set(saved.filter((id): id is string => typeof id === "string" && /^[a-zA-Z0-9_-]{1,80}$/.test(id)))];
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Record<string, number>>({});
  const [favorites, setFavorites] = useState<string[]>([]);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [catalogResult, setCatalogResult] = useState<{ query: string; products: Product[] }>({ query: "", products: [] });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try { setCart(readCart()); } catch { /* Ignore invalid or unavailable browser storage. */ }
      try { setFavorites(readFavorites()); } catch { /* Ignore invalid or unavailable browser storage. */ }
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const productIds = useMemo(() => [...new Set([...Object.keys(cart), ...favorites])].sort(), [cart, favorites]);
  const productIdQuery = productIds.join(",");
  const productIdSet = useMemo(() => new Set(productIds), [productIds]);
  const catalogLoading = ready && Boolean(productIdQuery) && catalogResult.query !== productIdQuery;
  const catalogProducts = useMemo(
    () => productIdQuery && catalogResult.query === productIdQuery ? catalogResult.products : [],
    [productIdQuery, catalogResult],
  );
  useEffect(() => {
    if (!ready || !productIdQuery) return;
    const controller = new AbortController();
    fetch(`/api/catalog?${new URLSearchParams({ id: productIdQuery })}`, { signal: controller.signal, cache: "no-store" })
      .then(async response => {
        if (!response.ok) throw new Error("Catalog request failed.");
        return response.json() as Promise<{ products: Product[] }>;
      })
      .then(result => setCatalogResult({ query: productIdQuery, products: Array.isArray(result.products) ? result.products : [] }))
      .catch(() => { if (!controller.signal.aborted) setCatalogResult({ query: productIdQuery, products: [] }); });
    return () => controller.abort();
  }, [ready, productIdQuery]);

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
    addToCart: (id: string, availableStock?: number) => {
      if (!/^[a-zA-Z0-9_-]{1,80}$/.test(id)) return;
      setCart(current => {
        const product = catalogProducts.find(item => item.id === id);
        const maximum = Math.min(Math.max(availableStock ?? product?.stock ?? 99, 0), 99);
        if (!maximum || (!current[id] && Object.keys(current).length >= 30)) return current;
        return { ...current, [id]: Math.min((current[id] ?? 0) + 1, maximum) };
      });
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
      if (!/^[a-zA-Z0-9_-]{1,80}$/.test(id)) return;
      setFavorites(current => current.includes(id) ? current.filter(item => item !== id) : current.length < 100 ? [...current, id] : current);
    },
    setQuantity: (id: string, quantity: number) => {
      if (!productIdSet.has(id) || !Number.isInteger(quantity)) return;
      setCart(current => {
        if (quantity < 1) {
          const next = { ...current };
          delete next[id];
          return next;
        }
        const stock = catalogProducts.find(item => item.id === id)?.stock;
        if (stock === 0) return current;
        return { ...current, [id]: Math.min(quantity, stock === undefined ? 99 : stock, 99) };
      });
    },
  }), [catalogProducts, productIdSet]);

  const value = useMemo(() => ({ ready, catalogLoading, catalogProducts, cart, favorites, cartDrawerOpen, ...actions }), [ready, catalogLoading, catalogProducts, cart, favorites, cartDrawerOpen, actions]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore must be used inside StoreProvider");
  return store;
}
