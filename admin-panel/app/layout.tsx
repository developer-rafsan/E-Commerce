import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.ADMIN_AUTH_URL || process.env.AUTH_URL || "http://localhost:4002"),
  title: { default: "SUMU SHOP Admin", template: "%s | SUMU SHOP Admin" },
  description: "SUMU SHOP administration workspace.",
  robots: { index: false, follow: false, noarchive: true },
};

export default function AdminRootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="bn"><body>{children}</body></html>;
}
