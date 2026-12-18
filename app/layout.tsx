import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/components/store-provider";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { BackToTop } from "@/components/back-to-top";

export const metadata: Metadata = {
  title: "SUMU SHOP | সহজ অনলাইন কেনাকাটা",
  description: "বাংলাদেশে পছন্দের পণ্য খুঁজুন এবং Cash on Delivery-এ অর্ডার করুন।",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="bn" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <StoreProvider><Header />{children}<Footer /><BackToTop /></StoreProvider>
      </body>
    </html>
  );
}

