import { FooterContacts } from "@/components/footer/footer-contacts";
import { FooterBrand } from "@/components/footer/footer-brand";
import { FooterLinks } from "@/components/footer/footer-links";
import { FooterFacebook } from "@/components/footer/footer-facebook";

export function Footer() {
  return (
    <footer id="contact" data-component="site-footer" className="bg-[#41434f] text-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12">
        <FooterContacts />
        <div className="my-8 border-t border-white/10 sm:my-10" />
        <div className="grid items-start gap-9 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.2fr] lg:gap-10">
          <FooterBrand />
          <FooterLinks />
          <div className="sm:col-span-2 lg:col-span-1"><FooterFacebook /></div>
        </div>
      </div>
      <div data-component="site-footer__copyright" className="bg-[#343640] px-4 py-5 text-center text-sm text-[#d1d5df]">
        © {new Date().getFullYear()} SUMU SHOP. সর্বস্বত্ব সংরক্ষিত।
      </div>
    </footer>
  );
}
