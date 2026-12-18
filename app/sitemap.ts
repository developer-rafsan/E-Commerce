import type { MetadataRoute } from "next";
import { categories, products } from "@/data/products";

export default function sitemap(): MetadataRoute.Sitemap {
  if (process.env.CATALOG_APPROVED !== "true") return [];

  const siteUrl = process.env.SITE_URL?.trim() || "http://localhost:4001";
  const routes = [
    "",
    "/shop",
    "/categories",
    "/brands",
    ...categories.map(({ slug }) => `/categories/${slug}`),
    ...products.map(({ slug }) => `/product/${slug}`),
    ...new Set(products.map(({ brand }) => `/brands/${encodeURIComponent(brand)}`)),
  ];

  return [...new Set(routes)].map((route) => ({ url: new URL(route, siteUrl).toString() }));
}
