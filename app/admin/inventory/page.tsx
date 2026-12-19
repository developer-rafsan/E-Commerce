import Link from "next/link";
import { InventoryForm } from "@/components/admin/forms";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminInventoryPage({ searchParams }: { searchParams: Promise<{ q?: string; stock?: string }> }) {
  const params = await searchParams;
  const q = (params.q ?? "").trim().slice(0, 100);
  const stock = params.stock === "low" ? "low" : params.stock === "empty" ? "empty" : "all";
  const inventory = await prisma.inventory.findMany({ where: { ...(q ? { product: { name: { contains: q } } } : {}), ...(stock === "empty" ? { quantity: 0 } : {}) }, include: { product: { select: { id: true, name: true, slug: true, sku: true, status: true } } }, orderBy: [{ quantity: "asc" }, { updatedAt: "desc" }], take: 500 });
  const visible = stock === "low" ? inventory.filter((item) => item.quantity > 0 && item.quantity <= item.lowStockThreshold) : inventory;
  return <div><header className="mb-5"><h1 className="text-2xl font-extrabold">ইনভেন্টরি</h1><p className="mt-1 text-sm text-gray-500">স্টক পরিবর্তন করলে checkout পরবর্তী অর্ডারে সেটি ব্যবহার করবে।</p></header>
    <form method="get" className="mb-5 flex flex-wrap gap-2 rounded-xl border bg-white p-4"><input name="q" defaultValue={q} maxLength={100} aria-label="পণ্য খুঁজুন" placeholder="পণ্যের নাম" className="min-h-11 min-w-48 flex-1 rounded-lg border border-gray-200 px-3" /><select name="stock" defaultValue={stock} aria-label="স্টক ফিল্টার" className="min-h-11 rounded-lg border border-gray-200 bg-white px-3"><option value="all">সব স্টক</option><option value="low">কম স্টক</option><option value="empty">স্টক নেই</option></select><button className="rounded-lg bg-gray-900 px-4 text-sm font-semibold text-white">ফিল্টার</button></form>
    <div className="space-y-3">{visible.map((item) => <article key={item.productId} className="grid gap-3 rounded-xl border border-[#e3e8e2] bg-white p-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center"><div><Link href={`/admin/products/${item.productId}`} className="font-bold">{item.product.name}</Link><p className="mt-1 text-sm text-gray-500">SKU: {item.product.sku ?? "—"} · {item.product.status}</p><p className={`mt-1 text-sm font-semibold ${item.quantity <= item.lowStockThreshold ? "text-[#a90404]" : "text-[#167A3C]"}`}>{item.quantity === 0 ? "স্টক নেই" : item.quantity <= item.lowStockThreshold ? "কম স্টক" : "স্টকে আছে"} · {item.quantity} টি</p></div><InventoryForm productId={item.productId} quantity={item.quantity} threshold={item.lowStockThreshold} /></article>)}{!visible.length && <p className="rounded-xl bg-white p-8 text-center text-gray-500">কোনো পণ্য পাওয়া যায়নি।</p>}</div>
  </div>;
}
