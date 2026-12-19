import { LuMenu, LuX } from "react-icons/lu";

export function HeaderMenuToggle({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  return (
    <button type="button" onClick={onToggle} aria-haspopup="dialog" aria-expanded={open} aria-controls="header-navigation-drawer" aria-label={open ? "মেনু বন্ধ করুন" : "মেনু খুলুন"} data-component="site-header__menu-toggle" className="flex h-11 w-11 items-center justify-center rounded-2xl text-[#167A3C] hover:bg-white sm:hidden">
      {open ? <LuX size={22} /> : <LuMenu size={22} />}
    </button>
  );
}
