import Link from "next/link";
import { LuCheck, LuShoppingBag } from "react-icons/lu";

const sizes = {
  sm: "size-9 rounded-[10px]",
  md: "size-12 rounded-[14px]",
  lg: "size-20 rounded-[22px]",
};

export function BrandMark({ size = "md" }: { size?: keyof typeof sizes }) {
  return (
    <Link href="/" aria-label="SUMU SHOP হোম" data-component="brand-mark" className={`${sizes[size]} relative inline-flex shrink-0 items-center justify-center bg-[#a90404] text-white`}>
      <LuShoppingBag aria-hidden="true" strokeWidth={1.8} className="size-[69%]" />
      <LuCheck aria-hidden="true" strokeWidth={2.6} className="absolute left-1/2 top-[58%] size-[26%] -translate-x-1/2 -translate-y-1/2 text-white" />
    </Link>
  );
}
