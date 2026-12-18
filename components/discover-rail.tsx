"use client";

import Image from "next/image";
import Link from "next/link";
import { LuChevronLeft, LuChevronRight } from "react-icons/lu";
import { useRef } from "react";
import type { Swiper as SwiperInstance } from "swiper";
import { A11y, Keyboard, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";

const collections = [
  { title: "পছন্দের সব পণ্য", image: "/images/hero/everyday.webp", href: "/shop", color: "from-[#3e281c]/90" },
  { title: "সুন্দর ঘর ও জীবন", image: "/images/hero/home.webp", href: "/categories/home-living", color: "from-[#37452c]/90" },
  { title: "বিশেষ অফার", image: "/images/hero/offer.webp", href: "/shop?sort=offers", color: "from-[#740404]/90" },
  { title: "বিউটি ও কেয়ার", image: "/images/hero/beauty.webp", href: "/categories/beauty-care", color: "from-[#744944]/90" },
  { title: "দরকারি গ্যাজেট", image: "/images/categories/gadgets.webp", href: "/categories/gadgets", color: "from-[#344859]/90" },
  { title: "রান্নাঘরের পছন্দ", image: "/images/categories/kitchen.webp", href: "/categories/kitchen", color: "from-[#594032]/90" },
];

export function DiscoverRail() {
  const swiper = useRef<SwiperInstance | null>(null);

  return (
    <section data-component="discover-rail" className="bg-[#eff3fa] px-4 py-8 sm:px-8 sm:py-11">
      <div className="mb-6 text-center">
        <div className="flex items-center justify-center gap-3">
          <span aria-hidden="true" className="h-px w-8 bg-[#167A3C]/45 sm:w-10" />
          <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">আরও জানুন</h2>
          <span aria-hidden="true" className="h-px w-8 bg-[#167A3C]/45 sm:w-10" />
        </div>
        <p className="mt-2 text-sm text-gray-600">আপনার পছন্দের সংগ্রহগুলো ঘুরে দেখুন</p>
      </div>

      <div className="relative mx-auto max-w-[1800px]">
        <Swiper
          modules={[A11y, Keyboard, Pagination]}
          onSwiper={instance => { swiper.current = instance; }}
          slidesPerView={1.25}
          spaceBetween={12}
          breakpoints={{
            480: { slidesPerView: 2.2 },
            768: { slidesPerView: 3 },
            1100: { slidesPerView: 4 },
            1440: { slidesPerView: 5.2 },
          }}
          rewind
          keyboard={{ enabled: true, onlyInViewport: true }}
          pagination={{ clickable: true }}
          className="w-full !pb-8 [--swiper-pagination-bottom:3px] [&:not(.swiper-initialized)_.swiper-slide]:mr-3 [&:not(.swiper-initialized)_.swiper-slide]:w-[78%] min-[480px]:[&:not(.swiper-initialized)_.swiper-slide]:w-[43%] md:[&:not(.swiper-initialized)_.swiper-slide]:w-[32%] min-[1100px]:[&:not(.swiper-initialized)_.swiper-slide]:w-[24%] min-[1440px]:[&:not(.swiper-initialized)_.swiper-slide]:w-[19%]"
          aria-label="আরও পণ্য ও সংগ্রহ"
        >
          {collections.map(collection => (
            <SwiperSlide key={collection.href}>
              <Link href={collection.href} data-component="discover-rail__banner" className="relative isolate flex aspect-[2/1] items-end overflow-hidden rounded-xl bg-[#e7e1da] p-4 sm:p-5">
                <Image src={collection.image} alt="" fill sizes="(min-width: 1440px) 20vw, (min-width: 1100px) 25vw, (min-width: 768px) 33vw, 80vw" className="object-cover object-center" />
                <span aria-hidden="true" className={`absolute inset-0 bg-gradient-to-r ${collection.color} via-black/20 to-transparent`} />
                <span className="relative max-w-[85%] text-base font-bold leading-tight text-white sm:text-lg">{collection.title}</span>
              </Link>
            </SwiperSlide>
          ))}
        </Swiper>

        <button type="button" onClick={() => swiper.current?.slidePrev()} aria-label="আগের সংগ্রহ" className="absolute -left-3 top-[40%] z-10 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-gray-700 shadow-md sm:-left-4">
          <LuChevronLeft size={21} />
        </button>
        <button type="button" onClick={() => swiper.current?.slideNext()} aria-label="পরের সংগ্রহ" className="absolute -right-3 top-[40%] z-10 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-gray-700 shadow-md sm:-right-4">
          <LuChevronRight size={21} />
        </button>
      </div>
    </section>
  );
}
