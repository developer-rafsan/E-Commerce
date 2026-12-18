"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LuHeart, LuHouse, LuLayoutGrid, LuShoppingBag, LuUserRound } from "react-icons/lu";
import { HeaderSearch } from "@/components/header/header-search";

const tabs = [
  { href: "/", label: "Home", icon: LuHouse },
  { href: "/shop", label: "Shop", icon: LuShoppingBag },
  { href: "/categories", label: "Category", icon: LuLayoutGrid },
  { href: "/profile", label: "Profile", icon: LuUserRound },
  { href: "/favorites", label: "Favorite", icon: LuHeart },
];

export function MobileNavigation() {
  const pathname = usePathname();

  return (
    <nav aria-label="মোবাইল মেনু" data-component="mobile-navigation" className="fixed inset-x-0 bottom-0 z-[45] rounded-t-2xl border-t border-[#dce8dc] bg-white px-3 pt-2.5 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-5px_18px_rgba(22,57,35,0.08)] sm:hidden">
      <HeaderSearch mobile />
      <ul className="mt-2 grid grid-cols-5 gap-0.5">
        {tabs.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== "/" && pathname?.startsWith(href + "/"));
          return (
            <li key={href} className="min-w-0">
              <Link href={href} aria-current={active ? "page" : undefined} className={`flex h-[3.375rem] min-w-0 flex-col items-center justify-center gap-1 rounded-xl text-[11px] leading-none font-semibold ${active ? "bg-[#e8f4e9] text-[#17693a]" : "text-[#496052]"}`}>
                <Icon size={21} aria-hidden="true" />
                <span lang="en">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
