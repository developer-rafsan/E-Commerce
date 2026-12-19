import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const params = await searchParams;
  const q = (params.q ?? "").trim().slice(0, 100);
  const where = { role: "CUSTOMER", ...(q ? { OR: [{ name: { contains: q } }, { email: { contains: q } }, { phone: { contains: q } }] } : {}) };
  const [customers, total] = await Promise.all([
    prisma.user.findMany({ where, select: { id: true, name: true, email: true, phone: true, district: true, createdAt: true, _count: { select: { orders: true } } }, orderBy: { createdAt: "desc" }, take: 100 }),
    prisma.user.count({ where }),
  ]);
  return <div><header className="mb-5"><h1 className="text-2xl font-extrabold">কাস্টমার</h1><p className="mt-1 text-sm text-gray-500">{total} টি customer account · ব্যক্তিগত তথ্য শুধু অনুমোদিত admin দেখতে পারে।</p></header>
    <form method="get" className="mb-5 flex gap-2 rounded-xl border bg-white p-4"><label htmlFor="customer-q" className="sr-only">কাস্টমার খুঁজুন</label><input id="customer-q" name="q" defaultValue={q} maxLength={100} placeholder="নাম, ইমেইল বা ফোন" className="min-h-11 min-w-0 flex-1 rounded-lg border border-gray-200 px-3" /><button className="rounded-lg bg-gray-900 px-4 text-sm font-semibold text-white">খুঁজুন</button></form>
    <div className="space-y-3">{customers.map((customer) => <article key={customer.id} className="rounded-xl border border-[#e3e8e2] bg-white p-4"><h2 className="font-bold">{customer.name || "নাম দেওয়া হয়নি"}</h2><p className="mt-1 break-all text-sm text-gray-600">{customer.email ?? "ইমেইল নেই"}</p><p className="mt-1 text-sm text-gray-500">{customer.phone ?? "ফোন নেই"} · {customer.district ?? "ঠিকানা নেই"} · {customer._count.orders} অর্ডার</p><Link href={`/admin/orders?q=${encodeURIComponent(customer.email ?? customer.phone ?? "")}`} className="mt-3 inline-flex min-h-9 items-center rounded-lg border px-3 text-sm font-semibold">অর্ডার দেখুন</Link></article>)}{!customers.length && <p className="rounded-xl bg-white p-8 text-center text-gray-500">কোনো কাস্টমার পাওয়া যায়নি।</p>}</div>
  </div>;
}
