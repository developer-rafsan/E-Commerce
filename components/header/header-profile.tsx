import Link from "next/link";
import { LuUserRound } from "react-icons/lu";

export function HeaderProfile() {
  return (
    <Link
      href="/profile"
      aria-label="আপনার প্রোফাইল"
      data-component="site-header__profile"
      className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#167A3C] transition hover:bg-[#edf5ee]"
    >
      <LuUserRound size={22} strokeWidth={1.9} aria-hidden="true" />
    </Link>
  );
}
