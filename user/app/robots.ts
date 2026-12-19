import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const approved = process.env.CATALOG_APPROVED === "true";
  const siteUrl = process.env.SITE_URL?.trim() || "http://localhost:4001";

  return {
    rules: {
      userAgent: "*",
      allow: approved ? "/" : undefined,
      disallow: approved ? ["/profile", "/checkout", "/cart", "/favorites", "/login", "/api/"] : "/",
    },
    sitemap: new URL("/sitemap.xml", siteUrl).toString(),
  };
}
