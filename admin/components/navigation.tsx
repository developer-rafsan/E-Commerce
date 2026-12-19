"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  ["/", "ড্যাশবোর্ড"],
  ["/products", "পণ্য"],
  ["/categories", "ক্যাটাগরি"],
  ["/brands", "ব্র্যান্ড"],
  ["/inventory", "ইনভেন্টরি"],
  ["/orders", "অর্ডার"],
  ["/customers", "কাস্টমার"],
  ["/settings", "ডেলিভারি সেটিংস"],
] as const;

export function AdminNavigation() {
  const pathname = usePathname();
  return <nav aria-label="অ্যাডমিন নেভিগেশন" className="admin-nav">
    {links.map(([href, label]) => {
      const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
      return <Link key={href} href={href} aria-current={active ? "page" : undefined} className="admin-nav__link">{label}</Link>;
    })}
  </nav>;
}
