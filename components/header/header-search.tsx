import { LuSearch } from "react-icons/lu";
import Form from "next/form";

export function HeaderSearch({ mobile = false }: { mobile?: boolean } = {}) {
  if (mobile) {
    return (
      <Form action="/shop" role="search" aria-label="মোবাইল পণ্য অনুসন্ধান" data-component="mobile-navigation__search" className="flex h-11 items-center gap-2 rounded-xl border border-[#dbe8db] bg-[#f1f6f0] px-1.5 focus-within:ring-2 focus-within:ring-[#167A3C]/50">
        <button type="submit" aria-label="পণ্য খুঁজুন" className="flex size-9 shrink-0 items-center justify-center text-[#167A3C]"><LuSearch size={19} aria-hidden="true" /></button>
        <input type="search" name="q" maxLength={100} placeholder="পণ্য, ক্যাটাগরি বা ব্র্যান্ড খুঁজুন" aria-label="পণ্য খুঁজুন" className="h-full min-w-0 flex-1 bg-transparent pr-2 text-base outline-none" />
      </Form>
    );
  }

  return (
    <Form action="/shop" role="search" data-component="site-header__search" className="mx-auto flex w-full max-w-[590px] items-center gap-3 rounded-lg border border-[#e3ebe3] bg-white px-3 sm:px-4">
      <input type="search" name="q" maxLength={100} placeholder="পণ্য, ক্যাটাগরি বা ব্র্যান্ড খুঁজুন" aria-label="পণ্য খুঁজুন" className="min-w-0 flex-1 bg-transparent px-1 py-2 text-sm sm:py-2.5 outline-none focus:outline-none focus-visible:outline-none" />
      <button type="submit" aria-label="পণ্য খুঁজুন" className="flex h-10 w-10 shrink-0 items-center justify-center text-[#167A3C]">
        <LuSearch size={22} strokeWidth={2.2} />
      </button>
    </Form>
  );
}

