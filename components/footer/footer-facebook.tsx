import Image from "next/image";
import { FaFacebookF } from "react-icons/fa6";
import { BrandMark } from "@/components/brand-mark";
import { shopConfig } from "@/lib/site-config";

export function FooterFacebook() {
  return (
    <section data-component="site-footer__facebook" className="rounded-xl border border-white/10 bg-white/[0.055] p-4 sm:p-5">
      <h2 className="text-lg font-bold text-white">আমাদের ফেসবুক পেজ</h2>
      <span aria-hidden="true" className="mt-3 block h-0.5 w-10 bg-[#8bd5a3]" />
      <div className="mt-5 overflow-hidden rounded-lg bg-white text-gray-900">
        <div className="relative aspect-[3/1] bg-[#f5ece1]">
          <Image src="/images/hero/offer.webp" alt="" fill sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw" className="object-cover object-right" />
          <span aria-hidden="true" className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full bg-[#1877f2] text-white"><FaFacebookF size={17} /></span>
        </div>
        <div className="relative flex items-center gap-3 px-4 pt-3">
          <BrandMark size="md" />
          <div>
            <p className="text-base font-bold text-gray-900">SUMU SHOP</p>
            <p className="text-xs text-gray-500">আমাদের অফিসিয়াল পেজ</p>
          </div>
        </div>
        <p className="px-4 pb-3 pt-3 text-sm leading-6 text-gray-600">নতুন পণ্য ও অফারের খবর জানতে আমাদের ফেসবুক পেজ দেখুন।</p>
        <a href={shopConfig.facebookUrl} target="_blank" rel="noopener noreferrer" className="mx-4 mb-4 flex items-center justify-center gap-2 rounded-md bg-[#1877f2] py-2.5 text-sm font-semibold text-white">
          <FaFacebookF size={15} aria-hidden="true" /> পেজ দেখুন
        </a>
      </div>
    </section>
  );
}
