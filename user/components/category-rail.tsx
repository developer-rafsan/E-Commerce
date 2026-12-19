"use client";

import Image from "next/image";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Keyboard, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import type { Category } from "@/data/products";

const categoryImages: Record<string, string> = {
  "home-living": "/images/hero/home.webp",
  "beauty-care": "/images/hero/beauty.webp",
  fashion: "/images/hero/everyday.webp",
  gadgets: "/images/categories/gadgets.webp",
  kitchen: "/images/categories/kitchen.webp",
  lighting: "/images/products/minimal-table-lamp.webp",
  "bags-pouches": "/images/products/daily-tote-bag.webp",
  "personal-care": "/images/products/care-brush.webp",
  storage: "/images/products/storage-box.webp",
  "travel-accessories": "/images/products/travel-mug.webp",
};

export function CategoryRail({ categories }: { categories: Category[] }) {
  return (
    <section data-component="category-rail" className="py-8 sm:py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-6 text-center">
          <div className="flex items-center justify-center gap-3">
            <span aria-hidden="true" className="h-px w-8 bg-[#167A3C]/45 sm:w-12" />
            <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">ক্যাটাগরিসমূহ</h2>
            <span aria-hidden="true" className="h-px w-8 bg-[#167A3C]/45 sm:w-12" />
          </div>
          <p className="mt-2 text-sm text-gray-600">আমাদের বাছাই করা জনপ্রিয় ক্যাটাগরি</p>
        </div>
        <div className="sm:hidden">
          <Swiper
            modules={[A11y, Keyboard, Pagination]}
            slidesPerView={2.2}
            spaceBetween={12}
            keyboard={{ enabled: true, onlyInViewport: true }}
            pagination={{ clickable: true }}
            className="w-full !pb-7 [--swiper-pagination-bottom:2px] [&:not(.swiper-initialized)_.swiper-slide]:mr-3 [&:not(.swiper-initialized)_.swiper-slide]:w-[43%]"
            aria-label="পণ্যের ক্যাটাগরি"
          >
            {categories.map(category => (
              <SwiperSlide key={category.slug} className="!h-auto">
                <CategoryCard category={category} />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
        <div className="hidden grid-cols-2 gap-3 sm:grid md:grid-cols-3 md:gap-4 lg:grid-cols-4 xl:grid-cols-5">
          {categories.map(category => (
            <CategoryCard key={category.slug} category={category} />
          ))}
        </div>
      </div>
    </section>
  );
}

function CategoryCard({ category }: { category: Category }) {
  return (
    <Link
      href={`/categories/${category.slug}`}
      data-component="category-rail__card"
      className="group flex h-full flex-col items-center justify-center gap-2.5 rounded-[10px] bg-white px-3 py-3 text-center sm:py-4"
    >
      <span className="relative size-[70px] shrink-0 overflow-hidden rounded-full border border-gray-200 sm:size-20" style={{ backgroundColor: category.tint }}>
        {categoryImages[category.slug] ? (
          <Image src={categoryImages[category.slug]} alt="" fill sizes="80px" className="object-cover object-[70%_center]" />
        ) : (
          <span className="flex h-full items-center justify-center text-2xl text-[#167A3C]">{category.icon}</span>
        )}
      </span>
      <span className="text-sm font-bold text-gray-900 group-hover:text-[#a90404]">{category.name}</span>
    </Link>
  );
}
