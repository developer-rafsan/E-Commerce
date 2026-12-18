import Link from "next/link";

const sizes = {
  sm: "size-9 rounded-[10px] text-[18px]",
  md: "size-12 rounded-[14px] text-[25px]",
  lg: "size-20 rounded-[22px] text-[40px]",
};

export function BrandMark({ size = "md" }: { size?: keyof typeof sizes }) {
  return (
    <Link href="/" aria-label="SUMU SHOP হোম" data-component="brand-mark" className={`${sizes[size]} inline-flex shrink-0 items-center justify-center bg-[#a90404] font-black leading-none tracking-[-0.09em] text-white`}>
      <span aria-hidden="true">SU</span>
    </Link>
  );
}
