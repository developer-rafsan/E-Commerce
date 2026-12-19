import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/data/products";

export const dynamic = "force-dynamic";

function bangladeshDayStart() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - 6 * 60 * 60 * 1000);
}

export default async function AdminDashboardPage() {
  const dayStart = bangladeshDayStart();
  const [ordersToday, orderCount, delivered, customerCount, recentOrders, inventory] = await Promise.all([
    prisma.order.count({ where: { createdAt: { gte: dayStart } } }),
    prisma.order.count(),
    prisma.order.aggregate({ where: { status: "DELIVERED" }, _count: { id: true }, _sum: { total: true } }),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.order.findMany({ take: 8, orderBy: { createdAt: "desc" }, select: { id: true, orderNumber: true, name: true, status: true, total: true, createdAt: true, items: { select: { productName: true, quantity: true } } } }),
    prisma.inventory.findMany({ take: 200, orderBy: { quantity: "asc" }, include: { product: { select: { id: true, name: true, status: true } } } }),
  ]);
  const lowStock = inventory.filter((record) => record.product.status !== "ARCHIVED" && record.quantity <= record.lowStockThreshold);
  const stats = [
    ["আজকের অর্ডার", ordersToday],
    ["সর্বমোট অর্ডার", orderCount],
    ["ডেলিভারি সম্পন্ন", delivered._count.id],
    ["সম্পন্ন COD অর্ডারের মূল্য", formatPrice(delivered._sum.total ?? 0)],
    ["কাস্টমার অ্যাকাউন্ট", customerCount],
    ["কম স্টকের পণ্য", lowStock.length],
  ];
  return <div>
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p className="text-sm font-bold text-[#167A3C]">SUMU SHOP</p><h1 className="mt-1 text-2xl font-extrabold">অ্যাডমিন ড্যাশবোর্ড</h1><p className="mt-1 text-sm text-gray-500">অর্ডার, পণ্য ও ইনভেন্টরির বর্তমান অবস্থা</p></div><Link href="/admin/products/new" className="rounded-lg bg-[#167A3C] px-4 py-3 text-sm font-bold text-white">নতুন পণ্য যোগ করুন</Link></div>
    <section aria-label="স্টোর সারাংশ" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{stats.map(([label, value]) => <article key={label} className="rounded-xl border border-[#e3e8e2] bg-white p-5"><p className="text-sm text-gray-500">{label}</p><p className="mt-2 text-2xl font-extrabold text-[#167A3C]">{value}</p></article>)}</section>
    <div className="mt-6 grid gap-6 lg:grid-cols-2">
      <section className="rounded-xl border border-[#e3e8e2] bg-white p-5"><div className="flex items-center justify-between gap-3"><h2 className="text-lg font-bold">সাম্প্রতিক অর্ডার</h2><Link href="/admin/orders" className="text-sm font-semibold text-[#167A3C]">সব অর্ডার →</Link></div>{recentOrders.length ? <ul className="mt-4 divide-y divide-gray-100">{recentOrders.map((order) => <li key={order.id} className="py-3"><Link href={`/admin/orders?q=${encodeURIComponent(order.orderNumber ?? order.id)}`} className="font-semibold">#{order.orderNumber ?? order.id}</Link><p className="mt-1 text-sm text-gray-500">{order.name} · {order.items.length} পণ্য · {formatPrice(order.total || 0)} · {order.status}</p></li>)}</ul> : <p className="mt-4 text-sm text-gray-500">এখনো অর্ডার নেই।</p>}</section>
      <section className="rounded-xl border border-[#e3e8e2] bg-white p-5"><div className="flex items-center justify-between gap-3"><h2 className="text-lg font-bold">কম স্টক</h2><Link href="/admin/inventory" className="text-sm font-semibold text-[#167A3C]">ইনভেন্টরি →</Link></div>{lowStock.length ? <ul className="mt-4 divide-y divide-gray-100">{lowStock.slice(0, 8).map((record) => <li key={record.productId} className="flex justify-between gap-3 py-3"><Link href={`/admin/products/${record.productId}`} className="font-semibold">{record.product.name}</Link><span className="shrink-0 text-sm text-[#a90404]">{record.quantity} টি বাকি</span></li>)}</ul> : <p className="mt-4 text-sm text-gray-500">কম স্টকের পণ্য নেই।</p>}</section>
    </div>
  </div>;
}
