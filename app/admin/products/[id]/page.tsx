import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ProductForm } from "@/components/admin/forms";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "পণ্য সম্পাদনা" };
export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [product, categories, brands] = await Promise.all([
    prisma.product.findUnique({ where: { id }, include: { images: { orderBy: { sortOrder: "asc" } }, inventory: true, categories: { select: { categoryId: true } } } }),
    prisma.category.findMany({ where: { status: "ACTIVE" }, select: { id: true, name: true }, orderBy: { sortOrder: "asc" } }),
    prisma.brand.findMany({ where: { status: "ACTIVE" }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);
  if (!product) notFound();
  const primaryImage = product.images.find((image) => image.isPrimary) ?? product.images[0];
  return <div><h1 className="mb-5 text-2xl font-extrabold">পণ্য সম্পাদনা</h1><ProductForm product={{ id: product.id, name: product.name, slug: product.slug, shortDescription: product.shortDescription, description: product.description, price: product.price, salePrice: product.salePrice, sku: product.sku, status: product.status, featured: product.featured, categoryId: product.categoryId, additionalCategoryIds: product.categories.map((item) => item.categoryId), brandId: product.brandId, image: primaryImage?.url ?? "", stock: product.inventory?.quantity ?? 0, lowStockThreshold: product.inventory?.lowStockThreshold ?? 5 }} categories={categories} brands={brands} /></div>;
}
