import type { Metadata } from "next";
import Link from "next/link";
import { LuMailCheck } from "react-icons/lu";

export const metadata: Metadata = { title: "ইমেইল দেখুন | SUMU SHOP", robots: { index: false, follow: false } };

export default function CheckEmailPage() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-xl items-center px-4 py-12">
      <section className="w-full rounded-3xl border border-[#e3e8e2] bg-white p-8 text-center sm:p-10">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-[#e5efe9] text-[#167A3C]"><LuMailCheck size={34} aria-hidden="true" /></span>
        <h1 className="mt-5 text-2xl font-extrabold">আপনার ইমেইল দেখুন</h1>
        <p className="mt-3 text-sm leading-6 text-gray-600">ইমেইল ঠিক থাকলে একবার ব্যবহারযোগ্য নিরাপদ login link পাঠানো হয়েছে। লিংকটি খুললেই নতুন account তৈরি হবে অথবা আগের account-এ login হবে।</p>
        <p className="mt-3 text-xs text-gray-500">কিছুক্ষণ পরেও না পেলে Spam folder দেখুন।</p>
        <Link href="/login" className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl border border-[#167A3C] px-5 py-3 font-bold text-[#167A3C]">লগইনে ফিরে যান</Link>
      </section>
    </main>
  );
}
