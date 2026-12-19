import { DeliveryRuleForm } from "@/components/admin/forms";
import { setDeliveryRuleStatus } from "@/app/admin/actions";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/data/products";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const rules = await prisma.deliveryRule.findMany({ orderBy: [{ priority: "desc" }, { createdAt: "asc" }] });
  return <div><header className="mb-5"><h1 className="text-2xl font-extrabold">ডেলিভারি সেটিংস</h1><p className="mt-1 max-w-3xl text-sm text-gray-500">চেকআউট ঠিকানা থেকে সবচেয়ে নির্দিষ্ট matching active rule বেছে নেয়। প্রতিটি district/area লিখিতভাবে মিলবে; ফাঁকা রাখলে সেটি wildcard। অন্তত একটি fallback rule রাখুন।</p></header>
    <section className="mb-7"><h2 className="mb-3 text-lg font-bold">নতুন ডেলিভারি রুল</h2><DeliveryRuleForm /></section>
    <section className="space-y-3">{rules.map((rule) => <article key={rule.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#e3e8e2] bg-white p-4"><div><h2 className="font-bold">{rule.name}</h2><p className="mt-1 text-sm text-gray-500">{rule.area || "সব এলাকা"}, {rule.district || "সব জেলা"} · {formatPrice(rule.deliveryCharge)}{rule.freeOverSubtotal ? ` · ${formatPrice(rule.freeOverSubtotal)}-এর পর ফ্রি` : ""} · priority {rule.priority}</p><p className={`mt-1 text-xs font-semibold ${rule.active ? "text-green-800" : "text-gray-500"}`}>{rule.active ? "সক্রিয়" : "নিষ্ক্রিয়"}</p></div><form action={setDeliveryRuleStatus}><input type="hidden" name="id" value={rule.id} /><input type="hidden" name="active" value={String(!rule.active)} /><button className="min-h-10 rounded-lg border border-gray-200 px-3 text-sm font-semibold">{rule.active ? "নিষ্ক্রিয় করুন" : "সক্রিয় করুন"}</button></form></article>)}{!rules.length && <p className="rounded-xl bg-amber-50 p-5 text-amber-900">কোনো delivery rule নেই। Rule যোগ না করা পর্যন্ত checkout নিরাপদে অর্ডার প্রত্যাখ্যান করবে।</p>}</section>
  </div>;
}
