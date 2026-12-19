import type { MetadataRoute } from "next";
import { getActiveBrands, getActiveCategories, getActiveProductSlugs } from "@/lib/catalog";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (process.env.CATALOG_APPROVED !== "true") return [];

  const siteUrl = process.env.SITE_URL?.trim() || "http://localhost:4001";
  const [productSlugs, categories, brands] = await Promise.all([
    getActiveProductSlugs(),
    getActiveCategories(),
    getActiveBrands(),
  ]);
  const routes = [
    "",
    "/shop",
    "/categories",
    "/brands",
    ...categories.map(({ slug }) => `/categories/${slug}`),
    ...productSlugs.map((slug) => `/product/${slug}`),
    ...brands.map(({ slug }) => `/brands/${encodeURIComponent(slug)}`),
  ];

  return [...new Set(routes)].map((route) => ({ url: new URL(route, siteUrl).toString() }));
}
