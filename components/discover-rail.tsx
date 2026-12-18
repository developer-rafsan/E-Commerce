"use client";

import Image from "next/image";
import Link from "next/link";
import { LuArrowRight, LuChevronLeft, LuChevronRight } from "react-icons/lu";
import { useRef } from "react";
import type { Swiper as SwiperInstance } from "swiper";
import { A11y, Keyboard, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";

const collections = [
  { title: "পছন্দের সব পণ্য", image: "/images/hero/everyday.webp", href: "/shop" },
  { title: "সুন্দর ঘর ও জীবন", image: "/images/hero/home.webp", href: "/categories/home-living" },
  { title: "বিশেষ অফার", image: "/images/hero/offer.webp", href: "/shop?sort=offers" },
  { title: "বিউটি ও কেয়ার", image: "/images/hero/beauty.webp", href: "/categories/beauty-care" },
  { title: "দরকারি গ্যাজেট", image: "/images/categories/gadgets.webp", href: "/categories/gadgets" },
  { title: "রান্নাঘরের পছন্দ", image: "/images/categories/kitchen.webp", href: "/categories/kitchen" },
];

export function DiscoverRail() {
  const swiper = useRef<SwiperInstance | null>(null);

  return (
    <section data-component="discover-rail" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-5 flex items-end justify-between gap-3 sm:mb-6">
        <div>
          <h2 className="text-2xl font-extrabold text-[#167A3C] sm:text-3xl">আরও জানুন</h2>
          <p className="mt-1 text-sm text-gray-500">আপনার পছন্দের সংগ্রহগুলো ঘুরে দেখুন</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button type="button" onClick={() => swiper.current?.slidePrev()} aria-label="আগের সংগ্রহ" className="flex size-10 items-center justify-center rounded-full border border-[#e3e8e2] bg-white text-[#167A3C] sm:size-11">
            <LuChevronLeft size={22} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => swiper.current?.slideNext()} aria-label="পরের সংগ্রহ" className="flex size-10 items-center justify-center rounded-full border border-[#e3e8e2] bg-white text-[#167A3C] sm:size-11">
            <LuChevronRight size={22} aria-hidden="true" />
          </button>
        </div>
      </div>
      <Swiper
        modules={[A11y, Keyboard, Pagination]}
        onSwiper={instance => { swiper.current = instance; }}
        slidesPerView={1.25}
        spaceBetween={12}
        breakpoints={{
          480: { slidesPerView: 2, spaceBetween: 12 },
          768: { slidesPerView: 3, spaceBetween: 16 },
          1024: { slidesPerView: 4, spaceBetween: 20 },
        }}
        rewind
        keyboard={{ enabled: true, onlyInViewport: true }}
        pagination={{ clickable: true }}
        className="w-full !pb-8 [--swiper-pagination-bottom:3px] [&:not(.swiper-initialized)_.swiper-slide]:mr-3 [&:not(.swiper-initialized)_.swiper-slide]:w-[calc((100%_-_3px)/1.25)] min-[480px]:[&:not(.swiper-initialized)_.swiper-slide]:w-[calc((100%_-_12px)/2)] md:[&:not(.swiper-initialized)_.swiper-slide]:mr-4 md:[&:not(.swiper-initialized)_.swiper-slide]:w-[calc((100%_-_32px)/3)] lg:[&:not(.swiper-initialized)_.swiper-slide]:mr-5 lg:[&:not(.swiper-initialized)_.swiper-slide]:w-[calc((100%_-_60px)/4)]"
        aria-label="আরও পণ্য ও সংগ্রহ"
      >
        {collections.map(collection => (
          <SwiperSlide key={collection.href} className="!h-auto">
            <Link href={collection.href} data-component="discover-rail__banner" className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#e3e8e2] bg-white">
              <div className="relative aspect-[4/3] overflow-hidden bg-[#e7e1da]">
                <Image src={collection.image} alt="" fill sizes="(min-width: 1280px) 300px, (min-width: 1024px) 25vw, (min-width: 768px) 33vw, (min-width: 480px) 50vw, 80vw" className="object-cover object-[70%_center] transition-transform duration-300 motion-safe:group-hover:scale-105" />
              </div>
              <div className="flex flex-1 items-center justify-between gap-3 p-4">
                <h3 className="text-base font-bold text-gray-900 sm:text-lg">{collection.title}</h3>
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#e8f2eb] text-[#167A3C] group-hover:bg-[#167A3C] group-hover:text-white">
                  <LuArrowRight size={18} aria-hidden="true" />
                </span>
              </div>
            </Link>
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
}
