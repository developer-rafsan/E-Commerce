import Image from "next/image";
import Link from "next/link";
import { LuTag } from "react-icons/lu";

export function OfferBanner() {
  return (
    <section data-component="offer-banner" className="relative isolate overflow-hidden rounded-2xl bg-[#f6ebe0] md:min-h-[300px]">
      <div data-component="offer-banner__image" className="relative aspect-[16/8] md:absolute md:inset-y-0 md:right-0 md:aspect-auto md:w-[68%]">
        <Image src="/images/hero/offer.webp" alt="" fill sizes="(min-width: 768px) 68vw, 100vw" className="object-cover object-[70%_center]" />
        <div className="absolute inset-0 hidden bg-gradient-to-r from-[#f6ebe0] via-[#f6ebe0]/10 to-transparent md:block" />
      </div>
      <div data-component="offer-banner__content" className="relative flex flex-col justify-center p-6 sm:p-8 md:min-h-[300px] md:w-[52%] lg:px-12">
        <h2 className="text-2xl font-bold leading-tight text-[#a90404] sm:text-3xl lg:text-4xl">পছন্দের পণ্যে<br/>দারুণ সাশ্রয়</h2>
        <p className="mt-3 max-w-sm text-sm leading-6 text-[#55463e] sm:text-base">বিশেষ ছাড়ের পণ্যগুলো ঘুরে দেখুন এবং নিজের পছন্দেরটি বেছে নিন।</p>
        <Link href="/shop?sort=offers" className="mt-5 inline-flex w-fit items-center gap-2 rounded-lg bg-[#a90404] px-5 py-3 text-sm font-semibold text-white">
          <LuTag size={18} aria-hidden="true" /> অফার দেখুন
        </Link>
      </div>
    </section>
  );
}
