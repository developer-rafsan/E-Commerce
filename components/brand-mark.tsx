import Link from "next/link";

const sizes = {
  sm: { badge: "size-9 rounded-[6px]", wordmark: "gap-1 text-[18px]" },
  md: { badge: "size-12 rounded-[9px]", wordmark: "gap-[5px] text-[25px]" },
  lg: { badge: "size-20 rounded-[14px]", wordmark: "gap-2 text-[40px]" },
};

export function BrandMark({ size = "md", onDark = false }: { size?: keyof typeof sizes; onDark?: boolean }) {
  const { badge, wordmark } = sizes[size];

  return (
    <Link
      href="/"
      aria-label="SUMU SHOP হোম"
      data-component="brand-mark"
      className={`inline-flex shrink-0 items-center whitespace-nowrap font-black leading-none tracking-[-0.035em] text-[#171717] ${wordmark}${onDark ? " rounded-xl bg-white py-2 pl-2 pr-3" : ""}`}
    >
      <span aria-hidden="true" className={`inline-flex shrink-0 items-center justify-center bg-[#dc2626] text-white ${badge}`}>SU</span>
      <span aria-hidden="true">MU</span>
    </Link>
  );
}
