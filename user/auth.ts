import { createHash } from "node:crypto";
import NextAuth, { type DefaultSession } from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import Google from "next-auth/providers/google";
import Facebook from "next-auth/providers/facebook";
import Resend from "next-auth/providers/resend";
import { prisma } from "@/lib/prisma";

declare module "next-auth" {
  interface User {
    emailVerified?: Date | null;
  }
  interface Session {
    user: DefaultSession["user"] & {
      id?: string;
      username?: string;
      provider?: string;
      emailIsVerified?: boolean;
    };
  }
}

export const authConfigured = Boolean(process.env.AUTH_SECRET);
const databaseConfigured = Boolean(process.env.DATABASE_URL);
export const loginProviders = {
  google: authConfigured && databaseConfigured && Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET),
  facebook: authConfigured && databaseConfigured && Boolean(process.env.AUTH_FACEBOOK_ID && process.env.AUTH_FACEBOOK_SECRET),
  email: authConfigured && databaseConfigured && Boolean(process.env.AUTH_RESEND_KEY && process.env.AUTH_RESEND_FROM),
};

function makeUsername(name: string | null | undefined, identity: string) {
  const alias = (name ?? "customer").normalize("NFKC").toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 40);
  const suffix = createHash("sha256").update(identity).digest("hex").slice(0, 12);
  return `${alias || "customer"}-${suffix}`;
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  providers: [
    // Google account linking is guarded by its verified-email claim in the sign-in callback below.
    ...(loginProviders.google ? [Google({ allowDangerousEmailAccountLinking: true })] : []),
    ...(loginProviders.facebook ? [Facebook] : []),
    ...(loginProviders.email ? [Resend({ apiKey: process.env.AUTH_RESEND_KEY, from: process.env.AUTH_RESEND_FROM })] : []),
  ],
  pages: { signIn: "/login", error: "/login", verifyRequest: "/login/check-email" },
  session: { strategy: "jwt", maxAge: 7 * 24 * 60 * 60 },
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === "google") {
        const googleProfile = profile as { email_verified?: unknown } | undefined;
        if (googleProfile?.email_verified !== true) return false;
      }
      if (user.email) user.email = user.email.trim().toLowerCase();
      if (user.id && user.email && user.emailVerified) {
        await prisma.order.updateMany({
          where: { email: user.email, userId: null, status: "PLACED" },
          data: { userId: user.id },
        });
      }
      return true;
    },
    async jwt({ token, account, user, profile }) {
      if (account && user) {
        const identity = `${account.provider}:${account.providerAccountId}`;
        token.identityId = user.id;
        token.provider = account.provider === "resend" ? "email" : account.provider;
        token.username = makeUsername(user.name, identity);
        token.emailVerified = Boolean(user.emailVerified) || account.provider === "resend" ||
          (account.provider === "google" && profile?.email_verified === true);
      } else if (user?.id) {
        token.identityId = user.id;
        token.provider = "email";
        token.username = makeUsername(user.name, user.id);
        token.emailVerified = Boolean(user.emailVerified);
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = typeof token.identityId === "string" ? token.identityId : "";
      session.user.username = typeof token.username === "string" ? token.username : undefined;
      session.user.provider = typeof token.provider === "string" ? token.provider : undefined;
      session.user.emailIsVerified = token.emailVerified === true;
      return session;
    },
  },
});

export async function getSession() {
  return authConfigured ? auth() : null;
}
