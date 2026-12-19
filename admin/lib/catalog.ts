import type { Prisma } from "@shared/generated/prisma/client";
import type { Brand, Category, Product } from "@/lib/products";
import { prisma } from "@/lib/prisma";

const publicProductWhere: Prisma.ProductWhereInput = {
  status: "ACTIVE",
  category: { status: "ACTIVE" },
  brand: { status: "ACTIVE" },
};

const publicProductInclude = {
  category: true,
  brand: true,
  categories: { include: { category: true } },
  images: { orderBy: { sortOrder: "asc" as const } },
  inventory: true,
};

type CatalogRecord = Prisma.ProductGetPayload<{ include: typeof publicProductInclude }>;

function toProduct(record: CatalogRecord): Product {
  const primaryImage = record.images.find((image) => image.isPrimary) ?? record.images[0];
  const hasSale = record.salePrice !== null && record.salePrice < record.price;
  return {
    id: record.id,
    slug: record.slug,
    name: record.name,
    category: record.category.slug,
    additionalCategories: record.categories.map(({ category }) => category.slug),
    brand: record.brand.name,
    price: record.currentPrice,
    regularPrice: record.price,
    salePrice: hasSale ? record.salePrice ?? undefined : undefined,
    oldPrice: hasSale ? record.price : undefined,
    color: record.color,
    icon: record.icon,
    image: primaryImage?.url,
    images: record.images.map(({ url, alt }) => ({ url, alt })),
    description: record.description,
    featured: record.featured,
    sku: record.sku,
    stock: record.inventory?.quantity ?? 0,
    status: record.status,
  };
}

export type ProductSort = "newest" | "price-asc" | "price-desc" | "name" | "featured";
export type ProductFilters = {
  query?: string;
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  onSale?: boolean;
  sort?: ProductSort;
  page?: number;
  pageSize?: number;
  featured?: boolean;
};

export async function getCatalogProducts(filters: ProductFilters = {}) {
  const requestedSize = Number.isSafeInteger(filters.pageSize) ? filters.pageSize! : 48;
  const requestedPage = Number.isSafeInteger(filters.page) ? filters.page! : 1;
  const pageSize = Math.min(Math.max(requestedSize, 1), 48);
  const page = Math.min(Math.max(requestedPage, 1), 100_000);
  const where: Prisma.ProductWhereInput = { ...publicProductWhere };
  const and: Prisma.ProductWhereInput[] = [];
  const query = filters.query?.normalize("NFC").trim().slice(0, 100);

  if (query) {
    const words = query.split(/\s+/).filter(Boolean).slice(0, 8);
    for (const word of words) {
      and.push({
        OR: [
          { name: { contains: word } },
          { slug: { contains: word } },
          { sku: { contains: word } },
          { brand: { name: { contains: word } } },
          { category: { name: { contains: word } } },
          { categories: { some: { category: { name: { contains: word } } } } },
        ],
      });
    }
  }
  if (filters.category) {
    and.push({
      OR: [
        { category: { slug: filters.category } },
        { categories: { some: { category: { slug: filters.category } } } },
      ],
    });
  }
  if (filters.brand) and.push({ brand: { slug: filters.brand } });
  if (Number.isSafeInteger(filters.minPrice) && filters.minPrice! >= 0) and.push({ currentPrice: { gte: filters.minPrice } });
  if (Number.isSafeInteger(filters.maxPrice) && filters.maxPrice! >= 0) and.push({ currentPrice: { lte: filters.maxPrice } });
  if (filters.onSale) and.push({ salePrice: { not: null } });
  if (filters.inStock) and.push({ inventory: { is: { quantity: { gt: 0 } } } });
  if (filters.featured !== undefined) and.push({ featured: filters.featured });
  if (and.length) where.AND = and;

  const orderBy: Prisma.ProductOrderByWithRelationInput[] = filters.sort === "price-asc"
    ? [{ currentPrice: "asc" }, { id: "asc" }]
    : filters.sort === "price-desc"
      ? [{ currentPrice: "desc" }, { id: "asc" }]
      : filters.sort === "name"
        ? [{ name: "asc" }, { id: "asc" }]
        : filters.sort === "newest"
          ? [{ createdAt: "desc" }, { id: "asc" }]
          : [{ featured: "desc" }, { createdAt: "desc" }, { id: "asc" }];

  const [rows, total] = await prisma.$transaction([
    prisma.product.findMany({ where, include: publicProductInclude, orderBy, skip: (page - 1) * pageSize, take: pageSize }),
    prisma.product.count({ where }),
  ]);
  return { products: rows.map(toProduct), total, page, pageSize, pageCount: Math.ceil(total / pageSize) };
}

export async function getActiveProductsByIds(ids: string[]) {
  const uniqueIds = [...new Set(ids.filter((id) => typeof id === "string" && id.length <= 80))].slice(0, 100);
  if (!uniqueIds.length) return [];
  const records = await prisma.product.findMany({ where: { ...publicProductWhere, id: { in: uniqueIds } }, include: publicProductInclude });
  const products = new Map(records.map((record) => [record.id, toProduct(record)]));
  return uniqueIds.map((id) => products.get(id)).filter((product): product is Product => Boolean(product));
}

export async function getActiveProductBySlug(slug: string) {
  const record = await prisma.product.findFirst({ where: { ...publicProductWhere, slug }, include: publicProductInclude });
  return record ? toProduct(record) : null;
}

export async function getActiveCategoryBySlug(slug: string) {
  return prisma.category.findFirst({
    where: { slug, status: "ACTIVE" },
    select: { id: true, slug: true, name: true, description: true, image: true, icon: true, tint: true, sortOrder: true },
  });
}

export async function getActiveCategories(): Promise<Category[]> {
  const rows = await prisma.category.findMany({
    where: { status: "ACTIVE" },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: { where: { status: "ACTIVE" } }, relatedProducts: { where: { product: { status: "ACTIVE" } } } } } },
  });
  return rows.map(({ _count, ...category }) => ({ ...category, productCount: _count.products + _count.relatedProducts }));
}

export async function getActiveBrandBySlug(slug: string) {
  return prisma.brand.findFirst({
    where: { slug, status: "ACTIVE" },
    select: { id: true, slug: true, name: true, description: true, image: true },
  });
}

export async function getActiveBrands(): Promise<Brand[]> {
  const rows = await prisma.brand.findMany({
    where: { status: "ACTIVE" },
    orderBy: { name: "asc" },
    include: { _count: { select: { products: { where: { status: "ACTIVE" } } } } },
  });
  return rows.map(({ _count, ...brand }) => ({ ...brand, productCount: _count.products }));
}

export async function getActiveProductSlugs() {
  const rows = await prisma.product.findMany({
    where: publicProductWhere,
    select: { slug: true },
    orderBy: { slug: "asc" },
  });
  return rows.map(({ slug }) => slug);
}

export async function getCategoryProducts(slug: string, filters: Omit<ProductFilters, "category"> = {}) {
  return getCatalogProducts({ ...filters, category: slug });
}

export async function getBrandProducts(slug: string, filters: Omit<ProductFilters, "brand"> = {}) {
  return getCatalogProducts({ ...filters, brand: slug });
}

export function toSlug(value: string) {
  return value.normalize("NFKC").trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
}
