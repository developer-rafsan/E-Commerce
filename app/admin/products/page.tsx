import Link from "next/link";
import { archiveProduct } from "@/app/admin/actions";
import { formatPrice } from "@/data/products";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
const statuses = ["DRAFT", "ACTIVE", "INACTIVE", "ARCHIVED"] as const;

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; page?: string }> }) {
  const params = await searchParams;
  const q = (params.q ?? "").trim().slice(0, 100);
  const status = statuses.includes(params.status as typeof statuses[number]) ? params.status : undefined;
  const pageValue = Number(params.page);
  const page = Number.isSafeInteger(pageValue) && pageValue > 0 ? Math.min(pageValue, 100_000) : 1;
  const where = { ...(status ? { status } : {}), ...(q ? { OR: [{ name: { contains: q } }, { slug: { contains: q } }, { sku: { contains: q } }] } : {}) };
  const [products, count] = await Promise.all([
    prisma.product.findMany({ where, include: { category: { select: { name: true } }, brand: { select: { name: true } }, inventory: true }, orderBy: [{ updatedAt: "desc" }, { id: "asc" }], skip: (page - 1) * 30, take: 30 }),
    prisma.product.count({ where }),
  ]);
  const pages = Math.ceil(count / 30);
  return <div>
    <header className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-2xl font-extrabold">পণ্য পরিচালনা</h1><p className="mt-1 text-sm text-gray-500">{count} টি পণ্য · Draft, active ও archived পণ্য</p></div><Link href="/admin/products/new" className="rounded-lg bg-[#167A3C] px-4 py-3 text-sm font-bold text-white">নতুন পণ্য</Link></header>
    <form className="mb-5 flex flex-wrap gap-2 rounded-xl border border-gray-200 bg-white p-4" method="get"><label className="sr-only" htmlFor="product-q">পণ্য খুঁজুন</label><input id="product-q" name="q" defaultValue={q} maxLength={100} placeholder="নাম, slug বা SKU" className="min-h-11 min-w-48 flex-1 rounded-lg border border-gray-200 px-3" /><select name="status" defaultValue={status ?? ""} aria-label="অবস্থা" className="min-h-11 rounded-lg border border-gray-200 bg-white px-3"><option value="">সব অবস্থা</option>{statuses.map((value) => <option key={value}>{value}</option>)}</select><button className="min-h-11 rounded-lg bg-gray-900 px-4 font-semibold text-white">ফিল্টার</button></form>
    <div className="space-y-3">{products.map((product) => <article key={product.id} className="grid gap-3 rounded-xl border border-[#e3e8e2] bg-white p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"><div className="min-w-0"><Link href={`/admin/products/${product.id}`} className="font-bold text-gray-900 hover:text-[#167A3C]">{product.name}</Link><p className="mt-1 truncate text-sm text-gray-500">{product.brand.name} · {product.category.name} · SKU: {product.sku ?? "—"}</p><p className="mt-1 text-sm font-semibold text-[#167A3C]">{formatPrice(product.currentPrice || product.price)} · স্টক {product.inventory?.quantity ?? 0} · {product.status}</p></div><div className="flex flex-wrap gap-2"><Link href={`/admin/products/${product.id}`} className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-semibold">সম্পাদনা</Link>{product.status !== "ARCHIVED" && <form action={archiveProduct}><input type="hidden" name="id" value={product.id} /><button className="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-700">Archive</button></form>}</div></article>)}{!products.length && <p className="rounded-xl bg-white p-8 text-center text-gray-500">কোনো পণ্য পাওয়া যায়নি।</p>}</div>
    {pages > 1 && <nav aria-label="পণ্যের পৃষ্ঠা" className="mt-5 flex justify-center gap-3">{page > 1 && <Link className="rounded-lg border bg-white px-4 py-2" href={`/admin/products?q=${encodeURIComponent(q)}&status=${status ?? ""}&page=${page - 1}`}>আগের</Link>}<span className="py-2 text-sm text-gray-600">পৃষ্ঠা {page} / {pages}</span>{page < pages && <Link className="rounded-lg border bg-white px-4 py-2" href={`/admin/products?q=${encodeURIComponent(q)}&status=${status ?? ""}&page=${page + 1}`}>পরের</Link>}</nav>}
  </div>;
}
