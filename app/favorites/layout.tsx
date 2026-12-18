import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "পছন্দের তালিকা | SUMU SHOP",
  robots: { index: false, follow: false },
};

export default function FavoritesLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
