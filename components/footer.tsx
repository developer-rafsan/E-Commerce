import { FooterContacts } from "@/components/footer/footer-contacts";
import { FooterBrand } from "@/components/footer/footer-brand";
import { FooterLinks } from "@/components/footer/footer-links";
import { FooterFacebook } from "@/components/footer/footer-facebook";

export function Footer() {
  return (
    <footer id="contact" data-component="site-footer" className="bg-[#30323b] text-white">
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-9">
        <FooterContacts />
        <div className="my-6 border-t border-white/10 sm:my-8" />
        <div className="grid items-start gap-7 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.1fr] lg:gap-10">
          <FooterBrand />
          <FooterLinks />
          <div className="sm:col-span-2 lg:col-span-1"><FooterFacebook /></div>
        </div>
      </div>
      <div data-component="site-footer__copyright" className="border-t border-white/10 bg-[#272933] px-4 py-4 text-center text-xs text-[#d1d5df] sm:text-sm">
        © {new Date().getFullYear()} SUMU SHOP. সর্বস্বত্ব সংরক্ষিত।
      </div>
    </footer>
  );
}
