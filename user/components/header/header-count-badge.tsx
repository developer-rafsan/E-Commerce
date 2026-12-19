export function HeaderCountBadge({ count, variant = "cart" }: { count: number; variant?: "cart" | "favorite" }) {
  if (count <= 0) return null;

  return (
    <span aria-hidden="true" className={`absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white ${variant === "favorite" ? "bg-[#e85f4a]" : "bg-[#167A3C]"}`}>
      {count}
    </span>
  );
}
