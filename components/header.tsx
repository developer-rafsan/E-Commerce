import { HeaderAnnouncement } from "@/components/header/header-announcement";
import { HeaderMain } from "@/components/header/header-main";
import { HeaderSearch } from "@/components/header/header-search";
import { HeaderFavorites } from "@/components/header/header-favorites";
import { HeaderCart } from "@/components/header/header-cart";
import { HeaderProfile } from "@/components/header/header-profile";
import { BrandMark } from "@/components/brand-mark";

export function Header() {
  return (
    <header data-component="site-header" className="sticky top-0 z-40 border-b border-[#e3ebe3] bg-[#f7faf6]/95 backdrop-blur">
      <HeaderAnnouncement />
      <HeaderMain
        logo={<BrandMark />}
        search={<HeaderSearch />}
        actions={<><HeaderProfile /><div className="hidden sm:block"><HeaderFavorites /></div><HeaderCart /></>}
      />
    </header>
  );
}
