"use client";

import { useRef } from "react";
import { LuChevronLeft, LuChevronRight } from "react-icons/lu";
import type { Swiper as SwiperInstance } from "swiper";
import { A11y, Keyboard, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import { ProductCard } from "@/components/product-card";
import type { Product } from "@/data/products";

export function ProductRail({ products, title, subtitle }: { products: Product[]; title: string; subtitle: string }) {
  const swiper = useRef<SwiperInstance | null>(null);

  if (products.length === 0) return null;

  return (
    <section data-component="product-rail" className="py-12 sm:py-16">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#167A3C]">{title}</h2>
          <p className="mt-1 text-sm text-gray-500">{subtitle}</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button type="button" onClick={() => swiper.current?.slidePrev()} aria-label="আগের পণ্য" className="flex size-10 items-center justify-center rounded-full border border-[#e3e8e2] bg-white text-[#167A3C]">
            <LuChevronLeft size={22} />
          </button>
          <button type="button" onClick={() => swiper.current?.slideNext()} aria-label="পরের পণ্য" className="flex size-10 items-center justify-center rounded-full border border-[#e3e8e2] bg-white text-[#167A3C]">
            <LuChevronRight size={22} />
          </button>
        </div>
      </div>
      <Swiper
        modules={[A11y, Keyboard, Pagination]}
        onSwiper={instance => { swiper.current = instance; }}
        slidesPerView={2}
        spaceBetween={12}
        breakpoints={{
          640: { slidesPerView: 3, spaceBetween: 16 },
          1024: { slidesPerView: 4, spaceBetween: 20 },
        }}
        rewind
        keyboard={{ enabled: true, onlyInViewport: true }}
        pagination={{ clickable: true }}
        className="w-full !pb-8 [--swiper-pagination-bottom:3px] [&:not(.swiper-initialized)_.swiper-slide]:mr-3 [&:not(.swiper-initialized)_.swiper-slide]:w-[calc((100%_-_12px)/2)] sm:[&:not(.swiper-initialized)_.swiper-slide]:mr-4 sm:[&:not(.swiper-initialized)_.swiper-slide]:w-[calc((100%_-_32px)/3)] lg:[&:not(.swiper-initialized)_.swiper-slide]:mr-5 lg:[&:not(.swiper-initialized)_.swiper-slide]:w-[calc((100%_-_60px)/4)]"
        aria-label={title}
      >
        {products.map(product => (
          <SwiperSlide key={product.id} className="!h-auto">
            <ProductCard product={product} />
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
}
