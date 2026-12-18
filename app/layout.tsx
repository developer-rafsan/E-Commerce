import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";
import { StoreProvider } from "@/components/store-provider";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { BackToTop } from "@/components/back-to-top";
import { MobileNavigation } from "@/components/mobile-navigation";
import { SitePreloader } from "@/components/site-preloader";

const siteUrl = process.env.SITE_URL?.trim() || "http://localhost:4001";
const catalogApproved = process.env.CATALOG_APPROVED === "true";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "SUMU SHOP | সহজ অনলাইন কেনাকাটা",
  description: "বাংলাদেশে পছন্দের পণ্য খুঁজুন এবং Cash on Delivery-এ অর্ডার করুন।",
  applicationName: "SUMU SHOP",
  openGraph: {
    type: "website",
    locale: "bn_BD",
    siteName: "SUMU SHOP",
    title: "SUMU SHOP | সহজ অনলাইন কেনাকাটা",
    description: "বাংলাদেশে পছন্দের পণ্য খুঁজুন এবং Cash on Delivery-এ অর্ডার করুন।",
    url: "/",
  },
  twitter: {
    card: "summary",
    title: "SUMU SHOP | সহজ অনলাইন কেনাকাটা",
    description: "বাংলাদেশে পছন্দের পণ্য খুঁজুন এবং Cash on Delivery-এ অর্ডার করুন।",
  },
  robots: { index: catalogApproved, follow: catalogApproved },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await headers();
  return (
    <html lang="bn" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <SitePreloader />
        <StoreProvider>
          <Header />
          {children}
          <Footer />
          <div aria-hidden="true" className="h-[calc(5rem+env(safe-area-inset-bottom))] sm:hidden" />
          <BackToTop />
          <MobileNavigation />
        </StoreProvider>
      </body>
    </html>
  );
}

