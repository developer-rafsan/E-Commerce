import { BrandForm } from "@/components/admin/forms";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminBrandsPage() {
  const brands = await prisma.brand.findMany({ include: { _count: { select: { products: true } } }, orderBy: { name: "asc" } });
  return <div><header className="mb-6"><h1 className="text-2xl font-extrabold">ব্র্যান্ড পরিচালনা</h1><p className="mt-1 text-sm text-gray-500">পণ্যে ব্যবহৃত ব্র্যান্ড মুছে ফেলার বদলে নিষ্ক্রিয় করুন।</p></header>
    <section className="mb-7"><h2 className="mb-3 text-lg font-bold">ব্র্যান্ড যোগ করুন</h2><BrandForm /></section>
    <section className="space-y-4">{brands.map((brand) => <article key={brand.id} className="rounded-xl border border-[#e3e8e2] bg-white p-4"><div className="mb-2 flex items-center gap-2"><h2 className="font-bold">{brand.name}</h2><span className={`rounded-full px-2 py-1 text-xs font-semibold ${brand.status === "ACTIVE" ? "bg-green-50 text-green-800" : "bg-gray-100 text-gray-700"}`}>{brand.status}</span><span className="text-xs text-gray-500">{brand._count.products} পণ্য</span></div><BrandForm brand={{ id: brand.id, name: brand.name, slug: brand.slug, description: brand.description, image: brand.image }} /></article>)}{!brands.length && <p className="rounded-xl bg-white p-6 text-gray-500">এখনো কোনো ব্র্যান্ড যোগ হয়নি।</p>}</section>
  </div>;
}
