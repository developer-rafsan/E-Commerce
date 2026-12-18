import { LuPhone, LuMessageCircle, LuFacebook } from "react-icons/lu";
import { shopConfig } from "@/lib/site-config";

const contactOptions = [
  {
    icon: LuPhone,
    title: "আমাদের কল করুন",
    detail: shopConfig.phoneDisplay,
    href: `tel:${shopConfig.phoneNumber}`,
    external: false,
  },
  {
    icon: LuMessageCircle,
    title: "মেসেঞ্জারে যোগাযোগ",
    detail: "অর্ডার ও পণ্য সম্পর্কে জানতে",
    href: shopConfig.messengerUrl,
    external: true,
  },
  {
    icon: LuFacebook,
    title: "আমাদের ফেসবুক পেজ",
    detail: "SUMU SHOP-এর আপডেট দেখুন",
    href: shopConfig.facebookUrl,
    external: true,
  },
];

export function FooterContacts() {
  return (
    <div data-component="site-footer__contacts" className="grid gap-2 rounded-xl border border-white/10 bg-white/[0.035] p-2 md:grid-cols-3 md:gap-0 md:divide-x md:divide-white/10 md:p-3">
      {contactOptions.map(({ icon: Icon, title, detail, href, external }) => (
        <a
          key={title}
          href={href}
          target={external ? "_blank" : undefined}
          rel={external ? "noopener noreferrer" : undefined}
          className="flex min-w-0 items-center gap-3 rounded-lg px-3 py-3 transition hover:bg-white/5 lg:gap-4 lg:px-5"
        >
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#8bd5a3]/10 text-[#8bd5a3]">
            <Icon size={25} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block text-base font-semibold text-white">{title}</span>
            <span className="mt-1 block text-xs leading-relaxed text-[#d1d5df]">{detail}</span>
          </span>
        </a>
      ))}
    </div>
  );
}

