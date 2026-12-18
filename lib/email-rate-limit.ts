import { createHmac } from "node:crypto";
import { prisma } from "@/lib/prisma";

const windowMs = 10 * 60 * 1000;
const maxAttempts = 3;

export async function reserveEmailAttempt(email: string) {
  if (process.env.NODE_ENV !== "production") return true;
  if (!process.env.AUTH_SECRET || !process.env.DATABASE_URL) return false;
  const emailKey = createHmac("sha256", process.env.AUTH_SECRET).update(email.trim().toLowerCase()).digest("hex");
  const windowStart = new Date(Date.now() - windowMs);

  try {
    return await prisma.$transaction(async (transaction) => {
      await transaction.orderAttempt.deleteMany({ where: { emailKey, createdAt: { lt: windowStart } } });
      const recentAttempts = await transaction.orderAttempt.count({ where: { emailKey, createdAt: { gte: windowStart } } });
      if (recentAttempts >= maxAttempts) return false;
      await transaction.orderAttempt.create({ data: { emailKey } });
      return true;
    });
  } catch {
    return false;
  }
}
