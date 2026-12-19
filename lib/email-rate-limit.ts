import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { logError } from "@/lib/logger";

const windowMs = 10 * 60 * 1000;
const maxIdentityAttempts = 3;
const maxIpAttempts = 12;

function hash(value: string) {
  return createHmac("sha256", process.env.AUTH_SECRET!).update(value).digest("hex");
}

async function getTrustedIpKey() {
  if (process.env.TRUST_PROXY_IP_HEADERS !== "true") return null;
  const requestHeaders = await headers();
  const candidate = requestHeaders.get("x-real-ip")?.trim();
  if (!candidate || isIP(candidate) === 0) return null;
  return hash(`ip:${candidate}`);
}

async function reserveRequestAttempt(identity: string) {
  if (process.env.NODE_ENV !== "production" || (process.env.CI === "true" && process.env.DISABLE_RATE_LIMITS === "true")) return true;
  if (!process.env.AUTH_SECRET || !process.env.DATABASE_URL) return false;

  const ipKey = await getTrustedIpKey();
  if (!ipKey) return false;
  const emailKey = hash(`identity:${identity.trim().toLowerCase()}`);
  const windowStart = new Date(Date.now() - windowMs);

  try {
    return await prisma.$transaction(async (transaction) => {
      await transaction.orderAttempt.deleteMany({ where: { createdAt: { lt: windowStart } } });
      const [identityAttempts, ipAttempts] = await Promise.all([
        transaction.orderAttempt.count({ where: { emailKey, createdAt: { gte: windowStart } } }),
        transaction.orderAttempt.count({ where: { ipKey, createdAt: { gte: windowStart } } }),
      ]);
      if (identityAttempts >= maxIdentityAttempts || ipAttempts >= maxIpAttempts) return false;
      await transaction.orderAttempt.create({ data: { emailKey, ipKey } });
      return true;
    }, { isolationLevel: "Serializable", maxWait: 3_000, timeout: 5_000 });
  } catch (error) {
    logError("security.rate_limit_store_failed", error);
    return false;
  }
}

export function reserveEmailAttempt(email: string) {
  return reserveRequestAttempt(`email:${email}`);
}

export function reserveOAuthAttempt(provider: "google" | "facebook") {
  return reserveRequestAttempt(`oauth:${provider}`);
}
