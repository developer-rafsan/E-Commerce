"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Swiper as SwiperInstance } from "swiper";
import { LuPause, LuPlay, LuStore } from "react-icons/lu";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";

const slides = [
  {
    title: "পছন্দের জিনিস,\nসহজ কেনাকাটা",
    description: "ঘর, নিজের যত্ন আর প্রতিদিনের প্রয়োজনীয় পণ্য এক জায়গায়।",
    image: "/images/hero/everyday.webp",
    href: "/shop",
    background: "bg-[#f5ece1]",
    gradient: "from-[#f5ece1]",
  },
  {
    title: "ঘরের জন্য সুন্দর\nদরকারি সবকিছু",
    description: "নিত্যদিনের কাজ আর ঘর সাজানোর জন্য পছন্দের পণ্য বেছে নিন।",
    image: "/images/hero/home.webp",
    href: "/categories/home-living",
    background: "bg-[#edf0e6]",
    gradient: "from-[#edf0e6]",
  },
  {
    title: "নিজের যত্নে\nপ্রতিদিনের পছন্দ",
    description: "বিউটি ও কেয়ার পণ্য নিয়ে সাজান আপনার দৈনন্দিন রুটিন।",
    image: "/images/hero/beauty.webp",
    href: "/categories/beauty-care",
    background: "bg-[#f6e9e5]",
    gradient: "from-[#f6e9e5]",
  },
];

export function HomeHero() {
  const slider = useRef<SwiperInstance | null>(null);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      if (media.matches) {
        slider.current?.autoplay.stop();
        setPlaying(false);
      }
    };
    syncMotion();
    media.addEventListener("change", syncMotion);
    return () => media.removeEventListener("change", syncMotion);
  }, []);

  function toggleAutoplay() {
    if (playing) slider.current?.autoplay.stop();
    else slider.current?.autoplay.start();
    setPlaying(!playing);
  }

  return (
    <section data-component="home-hero" aria-label="পছন্দের পণ্য ও সংগ্রহ" className="relative w-full overflow-hidden">
      <Swiper
        modules={[Autoplay, Pagination, A11y]}
        onSwiper={instance => { slider.current = instance; }}
        pagination={{ clickable: true }}
        autoplay={{ delay: 5500, disableOnInteraction: false, pauseOnMouseEnter: true }}
        loop
        className="w-full [--swiper-pagination-bottom:18px]"
      >
        {slides.map((slide, index) => {
          const Heading = index === 0 ? "h1" : "h2";

          return (
            <SwiperSlide key={slide.image} className="!h-auto">
              <div data-component="home-hero__slide" className={`relative isolate flex h-full flex-col ${slide.background} md:min-h-[420px] xl:min-h-[500px]`}>
                <div className="relative order-first aspect-[16/9] w-full md:absolute md:inset-y-0 md:right-0 md:aspect-auto md:w-[66%]">
                  <Image src={slide.image} alt="" fill sizes="(min-width: 768px) 66vw, 100vw" loading={index === 0 ? "eager" : "lazy"} fetchPriority={index === 0 ? "high" : "auto"} className="object-cover object-center" />
                  <div className={`absolute inset-0 hidden bg-gradient-to-r ${slide.gradient} via-transparent to-transparent md:block`} />
                </div>
                <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center px-6 pb-14 pt-6 sm:px-10 md:py-16">
                  <div className="max-w-[480px] md:max-w-[44%]">
                    <Heading className="whitespace-pre-line text-[29px] font-bold leading-[1.18] text-[#26352b] sm:text-4xl md:text-5xl xl:text-6xl">
                      {slide.title}
                    </Heading>
                    <p className="mt-4 max-w-md text-sm leading-relaxed text-[#4b5b50] sm:text-base md:mt-5">{slide.description}</p>
                    <Link href={slide.href} className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#a90404] px-6 py-3.5 text-sm font-bold text-white">
                      <LuStore size={20} aria-hidden="true" /> পণ্য দেখুন
                    </Link>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>
      <button type="button" onClick={toggleAutoplay} aria-label={playing ? "স্লাইড থামান" : "স্লাইড চালু করুন"} className="absolute bottom-3 right-4 z-20 flex size-10 items-center justify-center rounded-full border border-white/60 bg-white/90 text-[#a90404] shadow-sm sm:right-6">
        {playing ? <LuPause size={18} /> : <LuPlay size={18} />}
      </button>
    </section>
  );
}
