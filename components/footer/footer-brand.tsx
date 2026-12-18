import { FaFacebookF, FaFacebookMessenger } from "react-icons/fa6";
import { BrandMark } from "@/components/brand-mark";
import { shopConfig } from "@/lib/site-config";

export function FooterBrand() {
  return (
    <div data-component="site-footer__brand">
      <BrandMark size="lg" onDark />
      <p className="mt-5 max-w-[290px] text-sm leading-7 text-[#d1d5df]">পছন্দের পণ্য, সহজ কেনাকাটা। SUMU SHOP থেকে আপনার প্রয়োজনীয় পণ্য বেছে নিয়ে Cash on Delivery-এ অর্ডার করুন।</p>
      <h3 className="mt-5 text-sm font-semibold text-white">আমাদের অনুসরণ করুন</h3>
      <div className="mt-3 flex gap-3">
        <a href={shopConfig.facebookUrl} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="flex size-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-white/10"><FaFacebookF size={16} /></a>
        <a href={shopConfig.messengerUrl} target="_blank" rel="noopener noreferrer" aria-label="Messenger" className="flex size-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-white/10"><FaFacebookMessenger size={18} /></a>
      </div>
    </div>
  );
}
