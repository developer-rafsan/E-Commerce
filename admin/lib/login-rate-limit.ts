import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { logError } from "@/lib/logger";

const windowMs = 10 * 60 * 1000;
const maxIdentityAttempts = 3;
const maxIpAttempts = 12;

function hash(value: string) {
  return createHmac("sha256", process.env.ADMIN_AUTH_SECRET!).update(value).digest("hex");
}

async function trustedIpKey() {
  if (process.env.TRUST_PROXY_IP_HEADERS !== "true") return null;
  const ip = (await headers()).get("x-real-ip")?.trim();
  return ip && isIP(ip) ? hash(`admin-ip:${ip}`) : null;
}

export async function reserveAdminLoginAttempt(identity: string) {
  if (process.env.NODE_ENV !== "production" || (process.env.CI === "true" && process.env.DISABLE_RATE_LIMITS === "true")) return true;
  if (!process.env.ADMIN_AUTH_SECRET || !process.env.DATABASE_URL) return false;
  const ipKey = await trustedIpKey();
  if (!ipKey) return false;
  const emailKey = hash(`admin-identity:${identity.trim().toLowerCase()}`);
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
    logError("admin.login.rate_limit_failed", error);
    return false;
  }
}
