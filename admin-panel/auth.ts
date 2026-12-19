import NextAuth, { type DefaultSession } from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import Google from "next-auth/providers/google";
import Facebook from "next-auth/providers/facebook";
import Resend from "next-auth/providers/resend";
import { prisma } from "@/lib/prisma";

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & { id: string };
  }
}

const allowedRoles = ["ADMIN", "SUPER_ADMIN", "MANAGER"];
const authSecret = process.env.ADMIN_AUTH_SECRET;
const googleId = process.env.ADMIN_AUTH_GOOGLE_ID || process.env.AUTH_GOOGLE_ID;
const googleSecret = process.env.ADMIN_AUTH_GOOGLE_SECRET || process.env.AUTH_GOOGLE_SECRET;
const facebookId = process.env.ADMIN_AUTH_FACEBOOK_ID || process.env.AUTH_FACEBOOK_ID;
const facebookSecret = process.env.ADMIN_AUTH_FACEBOOK_SECRET || process.env.AUTH_FACEBOOK_SECRET;
const resendKey = process.env.ADMIN_AUTH_RESEND_KEY || process.env.AUTH_RESEND_KEY;
const resendFrom = process.env.ADMIN_AUTH_RESEND_FROM || process.env.AUTH_RESEND_FROM;

export const adminLoginProviders = {
  google: Boolean(authSecret && googleId && googleSecret),
  facebook: Boolean(authSecret && facebookId && facebookSecret),
  email: Boolean(authSecret && resendKey && resendFrom),
};

const secureCookies = process.env.NODE_ENV === "production";
const cookieName = (name: string) => secureCookies ? `__Secure-sumu-admin.${name}` : `sumu-admin.${name}`;
const cookieOptions = { httpOnly: true, sameSite: "lax" as const, path: "/", secure: secureCookies };

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: authSecret,
  adapter: PrismaAdapter(prisma),
  providers: [
    ...(adminLoginProviders.google ? [Google({
      clientId: googleId!,
      clientSecret: googleSecret!,
      allowDangerousEmailAccountLinking: true,
    })] : []),
    ...(adminLoginProviders.facebook ? [Facebook({ clientId: facebookId!, clientSecret: facebookSecret! })] : []),
    ...(adminLoginProviders.email ? [Resend({ apiKey: resendKey!, from: resendFrom! })] : []),
  ],
  pages: { signIn: "/login", error: "/login", verifyRequest: "/login?sent=1" },
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 },
  cookies: {
    sessionToken: { name: cookieName("session-token"), options: cookieOptions },
    callbackUrl: { name: cookieName("callback-url"), options: cookieOptions },
    csrfToken: { name: secureCookies ? "__Host-sumu-admin.csrf-token" : "sumu-admin.csrf-token", options: cookieOptions },
    pkceCodeVerifier: { name: cookieName("pkce.code_verifier"), options: { ...cookieOptions, maxAge: 15 * 60 } },
    state: { name: cookieName("state"), options: { ...cookieOptions, maxAge: 15 * 60 } },
    nonce: { name: cookieName("nonce"), options: cookieOptions },
    webauthnChallenge: { name: cookieName("challenge"), options: { ...cookieOptions, maxAge: 15 * 60 } },
  },
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === "google") {
        const googleProfile = profile as { email_verified?: unknown } | undefined;
        if (googleProfile?.email_verified !== true) return false;
      }
      const email = user.email?.trim().toLowerCase();
      if (!email || !user.id) return false;
      const existingAdmin = await prisma.user.findFirst({
        where: { email, role: { in: allowedRoles } },
        select: { id: true },
      });
      return existingAdmin?.id === user.id;
    },
    async session({ session, token }) {
      session.user.id = typeof token.sub === "string" ? token.sub : "";
      return session;
    },
  },
  trustHost: true,
});

export async function getAdminSession() {
  return authSecret ? auth() : null;
}
