import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import { FaFacebookF, FaGoogle } from "react-icons/fa6";
import { LuShieldCheck, LuUserRound } from "react-icons/lu";
import { getSession, loginProviders, signIn } from "@/auth";
import { reserveEmailAttempt, reserveOAuthAttempt } from "@/lib/email-rate-limit";
import { safeInternalRedirect } from "@/lib/safe-redirect";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "লগইন | SUMU SHOP", robots: { index: false, follow: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; sent?: string; callbackUrl?: string }> }) {
  const { error, sent, callbackUrl } = await searchParams;
  const returnTo = safeInternalRedirect(callbackUrl);
  const session = await getSession();
  if (session?.user?.id) redirect(returnTo);
  const errorMessage = error === "OAuthAccountNotLinked"
    ? "এই ইমেইলে আগে অন্যভাবে অ্যাকাউন্ট তৈরি হয়েছে। আগের পদ্ধতিতে লগইন করুন বা ইমেইল লগইন চেষ্টা করুন।"
    : error === "Configuration"
      ? "Google লগইন সংযোগ করা যাচ্ছে না। নেটওয়ার্ক ও OAuth সেটিংস যাচাই করে আবার চেষ্টা করুন, অথবা ইমেইল দিয়ে লগইন করুন।"
    : "লগইন সম্পন্ন হয়নি। আবার চেষ্টা করুন।";
  const providers = [
    { id: "google", label: "Google দিয়ে লগইন", icon: FaGoogle, style: "text-[#4285f4]" },
    { id: "facebook", label: "Facebook দিয়ে লগইন", icon: FaFacebookF, style: "text-[#1877f2]" },
  ] as const;

  async function login(formData: FormData) {
    "use server";
    const provider = formData.get("provider");
    if ((provider !== "google" && provider !== "facebook") || !loginProviders[provider]) {
      redirect("/login?error=Unavailable");
    }
    if (!await reserveOAuthAttempt(provider)) redirect("/login?error=Unavailable");
    try {
      await signIn(provider, { redirectTo: returnTo });
    } catch (error) {
      if (error instanceof AuthError) redirect("/login?error=OAuth");
      throw error;
    }
  }

  async function loginWithEmail(formData: FormData) {
    "use server";
    const rawEmail = formData.get("email");
    const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";
    if (!loginProviders.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      redirect("/login?error=Unavailable");
    }
    if (!await reserveEmailAttempt(email)) redirect("/login?error=Unavailable");
    try {
      await signIn("resend", { email, redirectTo: returnTo });
    } catch (error) {
      if (error instanceof AuthError) redirect("/login?error=Unavailable");
      throw error;
    }
  }

  return (
    <main data-component="login-page" className="mx-auto flex min-h-[65vh] max-w-7xl items-center justify-center px-4 py-10 sm:py-16">
      <section className="w-full max-w-md overflow-hidden rounded-2xl border border-[#e3e8e2] bg-white shadow-sm">
        <div className="border-b border-[#e3e8e2] bg-[#f1f6f1] px-6 py-8 text-center">
          <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-white text-[#167A3C]"><LuUserRound size={32} aria-hidden="true" /></span>
          <h1 className="mt-4 text-2xl font-extrabold text-gray-900">SUMU SHOP-এ লগইন</h1>
          <p className="mt-2 text-sm text-gray-600">আপনার Google অথবা Facebook অ্যাকাউন্ট ব্যবহার করুন।</p>
        </div>
        <div className="space-y-4 p-6 sm:p-8">
          {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-[#a90404]">{errorMessage}</p>}
          {sent === "1" && <p role="status" className="rounded-lg bg-[#e8f2eb] p-3 text-sm text-[#167A3C]">ইমেইল থাকলে লগইন লিংক পাঠানো হয়েছে। ইমেইল ইনবক্স দেখুন।</p>}
          {providers.map(({ id, label, icon: Icon, style }) => (
            <form action={login} key={id}>
              <input type="hidden" name="provider" value={id} />
              <button type="submit" disabled={!loginProviders[id]} className="flex min-h-13 w-full items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 font-bold text-gray-900 transition hover:border-[#167A3C] disabled:opacity-50">
                <Icon size={22} className={style} aria-hidden="true" /> {label}
              </button>
            </form>
          ))}
          {loginProviders.email && <>
            <div className="flex items-center gap-3 py-1 text-xs text-gray-400"><span className="h-px flex-1 bg-gray-200" />অথবা ইমেইল দিয়ে<span className="h-px flex-1 bg-gray-200" /></div>
            <form action={loginWithEmail} className="space-y-3">
              <label htmlFor="login-email" className="block text-sm font-semibold text-gray-700">ইমেইল ঠিকানা</label>
              <input id="login-email" name="email" type="email" required maxLength={254} autoComplete="email" placeholder="name@example.com" className="min-h-12 w-full rounded-xl border border-gray-200 px-4 outline-none focus:border-[#167A3C] focus:ring-2 focus:ring-[#167A3C]/10" />
              <button type="submit" className="min-h-12 w-full rounded-xl bg-[#167A3C] px-4 py-3 font-bold text-white transition hover:bg-[#0F5D2D]">ইমেইলে নিরাপদ লগইন লিংক পাঠান</button>
              <p className="text-center text-xs leading-5 text-gray-500">নতুন account হলে ইমেইল যাচাইয়ের পর তৈরি হবে; আগে থাকলে একইভাবে লগইন হবে।</p>
            </form>
          </>}
          {!loginProviders.google && !loginProviders.facebook && !loginProviders.email && <p className="text-center text-sm text-gray-500">লগইন চালু করতে database ও email provider সেটআপ প্রয়োজন।</p>}
          <p className="flex items-center justify-center gap-2 text-center text-xs text-gray-500"><LuShieldCheck className="shrink-0 text-[#167A3C]" size={17} /> নিরাপদ সামাজিক লগইন</p>
        </div>
      </section>
    </main>
  );
}
