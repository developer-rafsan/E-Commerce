import Link from "next/link";
import { LuChevronRight } from "react-icons/lu";

const footerLinks = [
  { label: "সকল পণ্য", href: "/shop" },
  { label: "ক্যাটাগরি", href: "/categories" },
  { label: "ডেলিভারি ও রিটার্ন", href: "/delivery-returns" },
  { label: "গোপনীয়তা নীতি", href: "/privacy" },
  { label: "শর্তাবলি", href: "/terms" },
  { label: "পছন্দের তালিকা", href: "/favorites" },
];

export function FooterLinks() {
  return (
    <nav aria-label="দরকারি লিংকসমূহ" data-component="site-footer__links">
      <h2 className="text-lg font-bold text-white">দরকারি লিংকসমূহ</h2>
      <span aria-hidden="true" className="mt-3 block h-0.5 w-10 bg-[#8bd5a3]" />
      <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4">
        {footerLinks.map(link => (
          <li key={link.href}>
            <Link href={link.href} className="flex items-center gap-1.5 text-sm text-[#e1e3eb] transition hover:text-white">
              <LuChevronRight size={15} className="shrink-0 text-[#8bd5a3]" aria-hidden="true" />
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
