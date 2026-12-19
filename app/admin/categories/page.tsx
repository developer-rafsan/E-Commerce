import { CategoryForm } from "@/components/admin/forms";
import { setCategoryStatus } from "@/app/admin/actions";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({ include: { _count: { select: { products: true, relatedProducts: true } } }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] });
  return <div><header className="mb-6"><h1 className="text-2xl font-extrabold">ক্যাটাগরি পরিচালনা</h1><p className="mt-1 text-sm text-gray-500">পণ্য-সংযুক্ত ক্যাটাগরি মুছে ফেলার বদলে নিষ্ক্রিয় করুন।</p></header>
    <section className="mb-7"><h2 className="mb-3 text-lg font-bold">ক্যাটাগরি যোগ করুন</h2><CategoryForm /></section>
    <section className="space-y-4">{categories.map((category) => <article key={category.id} className="grid gap-4 rounded-xl border border-[#e3e8e2] bg-white p-4 lg:grid-cols-[minmax(0,1fr)_auto]"><div><div className="mb-2 flex items-center gap-2"><h2 className="font-bold">{category.name}</h2><span className={`rounded-full px-2 py-1 text-xs font-semibold ${category.status === "ACTIVE" ? "bg-green-50 text-green-800" : "bg-gray-100 text-gray-700"}`}>{category.status}</span><span className="text-xs text-gray-500">{category._count.products + category._count.relatedProducts} পণ্য</span></div><CategoryForm category={{ id: category.id, name: category.name, slug: category.slug, description: category.description, image: category.image, sortOrder: category.sortOrder }} /></div>
      <form action={setCategoryStatus} className="flex items-end"><input type="hidden" name="id" value={category.id} /><input type="hidden" name="status" value={category.status === "ACTIVE" ? "INACTIVE" : "ACTIVE"} /><button className="min-h-11 rounded-lg border border-gray-200 px-4 text-sm font-semibold">{category.status === "ACTIVE" ? "নিষ্ক্রিয় করুন" : "সক্রিয় করুন"}</button></form>
    </article>)}{!categories.length && <p className="rounded-xl bg-white p-6 text-gray-500">এখনো কোনো ক্যাটাগরি যোগ হয়নি।</p>}</section>
  </div>;
}
