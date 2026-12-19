import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import { FaFacebookF, FaGoogle } from "react-icons/fa6";
import { LuShieldCheck } from "react-icons/lu";
import { adminLoginProviders, getAdminSession, signIn } from "@admin/auth";
import { reserveAdminLoginAttempt } from "@admin/lib/login-rate-limit";
import { safeAdminRedirect } from "@admin/lib/safe-redirect";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "অ্যাডমিন লগইন", robots: { index: false, follow: false } };

const messages: Record<string, string> = {
  AccessDenied: "এই অ্যাকাউন্টে অ্যাডমিন প্রবেশাধিকার নেই।",
  OAuthAccountNotLinked: "এই অ্যাকাউন্টটি অ্যাডমিন login-এর সঙ্গে যুক্ত নয়।",
  Configuration: "অ্যাডমিন লগইন provider এখন সংযুক্ত নয়।",
  OAuth: "লগইন সম্পন্ন হয়নি। provider configuration ও network পরীক্ষা করুন।",
  Unavailable: "এই অ্যাডমিন লগইন পদ্ধতি এখন চালু নেই।",
};

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ error?: string; sent?: string; callbackUrl?: string }> }) {
  const params = await searchParams;
  const existingSession = await getAdminSession();
  if (existingSession?.user?.id) {
    const admin = await prisma.user.findUnique({ where: { id: existingSession.user.id }, select: { role: true } });
    if (admin && ["ADMIN", "SUPER_ADMIN", "MANAGER"].includes(admin.role)) redirect("/");
  }

  const returnTo = safeAdminRedirect(params.callbackUrl);

  async function oauthLogin(formData: FormData) {
    "use server";
    const provider = formData.get("provider");
    if ((provider !== "google" && provider !== "facebook") || !adminLoginProviders[provider]) redirect("/login?error=Unavailable");
    if (!await reserveAdminLoginAttempt(`oauth:${provider}`)) redirect("/login?error=Unavailable");
    try {
      await signIn(provider, { redirectTo: returnTo });
    } catch (error) {
      if (error instanceof AuthError) redirect(`/login?error=${error.type === "AccessDenied" ? "AccessDenied" : "OAuth"}`);
      throw error;
    }
  }

  async function emailLogin(formData: FormData) {
    "use server";
    const value = formData.get("email");
    const email = typeof value === "string" ? value.trim().toLowerCase() : "";
    if (!adminLoginProviders.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) redirect("/login?error=Unavailable");
    const authorized = await prisma.user.findFirst({ where: { email, role: { in: ["ADMIN", "SUPER_ADMIN", "MANAGER"] } }, select: { id: true } });
    if (!authorized || !await reserveAdminLoginAttempt(`email:${email}`)) redirect("/login?error=Unavailable");
    try {
      await signIn("resend", { email, redirectTo: returnTo });
    } catch (error) {
      if (error instanceof AuthError) redirect("/login?error=Unavailable");
      throw error;
    }
  }

  return <main className="admin-login">
    <section className="admin-login__card" aria-labelledby="admin-login-title">
      <header className="admin-login__heading">
        <span className="admin-login__icon" aria-hidden="true">SU</span>
        <h1 id="admin-login-title">অ্যাডমিন লগইন</h1>
        <p>শুধু অনুমোদিত SUMU SHOP অ্যাডমিনদের জন্য</p>
      </header>
      <div className="admin-login__body">
        {params.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{messages[params.error] ?? "লগইন সম্পন্ন হয়নি। আবার চেষ্টা করুন।"}</p>}
        {params.sent === "1" && <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-800">অ্যাডমিন লগইন লিংক পাঠানো হলে ইমেইল দেখুন।</p>}
        <form action={oauthLogin}>
          <input type="hidden" name="provider" value="google" />
          <button className="admin-login__button w-full" type="submit" disabled={!adminLoginProviders.google}><FaGoogle aria-hidden="true" className="text-[#4285f4]" /> Google দিয়ে লগইন</button>
        </form>
        <form action={oauthLogin}>
          <input type="hidden" name="provider" value="facebook" />
          <button className="admin-login__button w-full" type="submit" disabled={!adminLoginProviders.facebook}><FaFacebookF aria-hidden="true" className="text-[#1877f2]" /> Facebook দিয়ে লগইন</button>
        </form>
        {adminLoginProviders.email && <>
          <div className="flex items-center gap-3 py-1 text-xs text-gray-400"><span className="h-px flex-1 bg-gray-200" />অথবা ইমেইল দিয়ে<span className="h-px flex-1 bg-gray-200" /></div>
          <form action={emailLogin} className="grid gap-3">
            <label htmlFor="admin-email" className="text-sm font-semibold">অ্যাডমিন ইমেইল</label>
            <input className="admin-login__field" id="admin-email" name="email" type="email" required maxLength={254} autoComplete="email" placeholder="name@example.com" />
            <button className="admin-login__submit" type="submit">নিরাপদ লগইন লিংক পাঠান</button>
          </form>
        </>}
        {!adminLoginProviders.google && !adminLoginProviders.facebook && !adminLoginProviders.email && <p role="status" className="text-center text-sm text-gray-600">অ্যাডমিন authentication configuration প্রয়োজন।</p>}
        <p className="flex items-center justify-center gap-2 pt-1 text-center text-xs text-gray-500"><LuShieldCheck className="text-[#167A3C]" aria-hidden="true" /> আলাদা admin session ও role যাচাই</p>
      </div>
    </section>
  </main>;
}
