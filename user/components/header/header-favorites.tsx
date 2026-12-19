"use client";

import Link from "next/link";
import { LuHeart } from "react-icons/lu";
import { useStore } from "@/components/store-provider";
import { HeaderCountBadge } from "./header-count-badge";

export function HeaderFavorites() {
  const { favorites } = useStore();
  return (
    <Link href="/favorites" data-component="site-header__favorites" aria-label={`পছন্দের তালিকা, ${favorites.length} টি পণ্য`} className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#167A3C] transition hover:bg-[#edf5ee]">
      <LuHeart size={22} strokeWidth={1.9} />
      <HeaderCountBadge count={favorites.length} variant="favorite" />
    </Link>
  );
}
