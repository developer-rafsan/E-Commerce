import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "আপনার কার্ট | SUMU SHOP",
  robots: { index: false, follow: false },
};

export default function CartLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
