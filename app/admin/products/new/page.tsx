import type { Metadata } from "next";
import { ProductForm } from "@/components/admin/forms";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "নতুন পণ্য" };
export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const [categories, brands] = await Promise.all([
    prisma.category.findMany({ where: { status: "ACTIVE" }, select: { id: true, name: true }, orderBy: { sortOrder: "asc" } }),
    prisma.brand.findMany({ where: { status: "ACTIVE" }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);
  return <div><h1 className="mb-5 text-2xl font-extrabold">নতুন পণ্য যোগ করুন</h1>{!categories.length || !brands.length ? <p className="rounded-xl bg-amber-50 p-5 text-amber-900">পণ্য তৈরির আগে অন্তত একটি সক্রিয় ক্যাটাগরি ও ব্র্যান্ড যোগ করুন।</p> : <ProductForm categories={categories} brands={brands} />}</div>;
}
