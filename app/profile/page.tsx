import type { Metadata } from "next";
import Link from "next/link";
import { LuHeart, LuMessageCircle, LuUserRound } from "react-icons/lu";

export const metadata: Metadata = { title: "প্রোফাইল | SUMU SHOP" };

export default function ProfilePage() {
  return (
    <main data-component="profile-page" className="mx-auto max-w-xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="rounded-2xl border border-[#e3ebe3] bg-white p-6">
        <span className="mb-4 flex size-12 items-center justify-center rounded-xl bg-[#e8f4e9] text-[#167A3C]"><LuUserRound size={24} aria-hidden="true" /></span>
        <h1 className="text-2xl font-extrabold">আমার প্রোফাইল</h1>
        <p className="mt-2 text-sm text-gray-600">এই দোকানে এখন অ্যাকাউন্ট খোলার সুবিধা নেই। পছন্দের পণ্য দেখতে বা অর্ডার নিয়ে সাহায্য পেতে নিচের লিংকগুলো ব্যবহার করুন।</p>
        <div className="mt-5 grid gap-2">
          <Link href="/favorites" className="flex min-h-11 items-center gap-3 rounded-xl bg-[#f1f6f0] px-4 font-semibold text-[#17693a]"><LuHeart size={19} aria-hidden="true" /> পছন্দের তালিকা</Link>
          <Link href="/#contact" className="flex min-h-11 items-center gap-3 rounded-xl bg-[#f1f6f0] px-4 font-semibold text-[#17693a]"><LuMessageCircle size={19} aria-hidden="true" /> অর্ডার সহায়তা</Link>
        </div>
      </div>
    </main>
  );
}
