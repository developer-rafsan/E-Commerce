import { shopConfig } from "@/lib/site-config";

const hotline = shopConfig.phoneDisplay;
const announcement = "বাংলাদেশের বিশ্বস্ত অনলাইন শপ · সারাদেশে Cash on Delivery সুবিধা · অর্ডার সহায়তা: ";

export function HeaderAnnouncement() {
  return (
    <div data-component="site-header__announcement" className="overflow-hidden border-b border-transparent bg-transparent py-2 text-sm font-semibold text-[#a90404]">
      <div className="site-announcement__track">
        <span>{announcement}<a href={`tel:${shopConfig.phoneNumber}`} className="underline-offset-2 hover:underline"><bdi>{hotline}</bdi></a></span>
        <span aria-hidden="true">{announcement}<a href={`tel:${shopConfig.phoneNumber}`} tabIndex={-1} className="underline-offset-2 hover:underline"><bdi>{hotline}</bdi></a></span>
      </div>
    </div>
  );
}

