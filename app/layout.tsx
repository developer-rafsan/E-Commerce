import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/components/store-provider";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { BackToTop } from "@/components/back-to-top";
import { MobileNavigation } from "@/components/mobile-navigation";
import { SitePreloader } from "@/components/site-preloader";

export const metadata: Metadata = {
  title: "SUMU SHOP | সহজ অনলাইন কেনাকাটা",
  description: "বাংলাদেশে পছন্দের পণ্য খুঁজুন এবং Cash on Delivery-এ অর্ডার করুন।",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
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

