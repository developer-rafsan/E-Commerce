import { products } from "@/data/products";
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
        <section className="py-12 sm:py-16">
          <SectionHeading title="জনপ্রিয় পণ্য" subtitle="আপনার পছন্দের কিছু পণ্য দেখে নিন" />
          <ProductGrid products={products.slice(0, 8)} />
        </section>
        <OfferBanner />
        <ProductRail products={products} />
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
