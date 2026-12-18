import { products } from "@/data/products";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "SUMU SHOP | সহজ অনলাইন কেনাকাটা", description: "বাংলাদেশে পছন্দের পণ্য খুঁজুন এবং Cash on Delivery-এ অর্ডার করুন।", alternates: { canonical: "/" } };

import { HomeHero } from "@/components/home-hero";
import { ProductGrid } from "@/components/product-grid";
import { CategoryRail } from "@/components/category-rail";
import { SectionHeading } from "@/components/section-heading";
import { OfferBanner } from "@/components/offer-banner";
import { DiscoverRail } from "@/components/discover-rail";
import { ProductRail } from "@/components/product-rail";

export default function HomePage() {
  return (
    <main>
      <HomeHero />
      <CategoryRail />
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <ProductRail title="জনপ্রিয় পণ্য" subtitle="আপনার পছন্দের কিছু পণ্য দেখে নিন" products={products.slice(0, 8)} />
        <OfferBanner />
      </div>
      <DiscoverRail />
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <section className="py-12 sm:py-16">
          <SectionHeading title="নতুন এসেছে" subtitle="নতুন পণ্যগুলো ঘুরে দেখুন" />
          <ProductGrid products={products.slice(-12)} />
        </section>
      </div>
    </main>
  );
}
