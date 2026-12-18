import Link from "next/link";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "ডেলিভারি ও রিটার্ন | SUMU SHOP", robots: { index: false, follow: false } };

export default function PolicyPage(){return <main className="mx-auto min-h-[60vh] max-w-3xl px-4 py-16"><h1 className="text-3xl font-extrabold text-[#167A3C]">নীতিমালা শিগগির যোগ করা হবে</h1><p className="mt-4 leading-7 text-gray-600">দোকানের আসল ডেলিভারি, রিটার্ন, গোপনীয়তা ও শর্তাবলি নিশ্চিত হলে এখানে প্রকাশ করা হবে।</p><Link href="/" className="mt-6 inline-block font-bold text-[#167A3C]">হোমে ফিরুন →</Link></main>}

