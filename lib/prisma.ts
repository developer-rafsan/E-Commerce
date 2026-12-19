import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

const databaseUrl = process.env.DATABASE_URL || "file:./prisma/sumu-shop.db";
const prismaProvider = process.env.PRISMA_PROVIDER || (databaseUrl.startsWith("postgres://") || databaseUrl.startsWith("postgresql://") ? "postgresql" : "sqlite");
if (prismaProvider !== "sqlite" && prismaProvider !== "postgresql") throw new Error("PRISMA_PROVIDER must be sqlite or postgresql.");
if (process.env.VERCEL === "1" && prismaProvider !== "postgresql") {
  throw new Error("Vercel deployments require a hosted PostgreSQL database; SQLite files are not durable across serverless instances.");
}

const adapter = prismaProvider === "postgresql"
  ? new PrismaPg({ connectionString: databaseUrl, max: Number(process.env.PG_POOL_MAX || 1), connectionTimeoutMillis: 5_000, idleTimeoutMillis: 10_000 })
  : new PrismaLibSql({ url: databaseUrl });

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
