import Link from "next/link";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin-auth";

export const metadata: Metadata = {
  title: { default: "অ্যাডমিন | SUMU SHOP", template: "%s | SUMU SHOP অ্যাডমিন" },
  robots: { index: false, follow: false, noarchive: true },
};

const links = [
  ["/admin", "ড্যাশবোর্ড"],
  ["/admin/products", "পণ্য"],
  ["/admin/categories", "ক্যাটাগরি"],
  ["/admin/brands", "ব্র্যান্ড"],
  ["/admin/inventory", "ইনভেন্টরি"],
  ["/admin/orders", "অর্ডার"],
  ["/admin/customers", "কাস্টমার"],
  ["/admin/settings", "ডেলিভারি সেটিংস"],
] as const;

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await requireAdmin();
  return <div className="min-h-[70vh] bg-[#f6f8f5]">
    <header className="border-b border-[#e3e8e2] bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <Link href="/admin" className="text-lg font-extrabold text-[#167A3C]">SUMU SHOP · Admin</Link>
        <Link href="/" className="text-sm font-semibold text-gray-600">Storefront দেখুন →</Link>
      </div>
      <nav aria-label="অ্যাডমিন নেভিগেশন" className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 pb-3 sm:px-6">
        {links.map(([href, label]) => <Link key={href} href={href} className="shrink-0 rounded-lg border border-gray-200 px-3 py-2 text-sm font-semibold text-gray-700 hover:border-[#167A3C] hover:text-[#167A3C]">{label}</Link>)}
      </nav>
    </header>
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
  </div>;
}
