import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@shared/generated/prisma/client";

const globalForPrisma = globalThis as unknown as { adminPrisma?: PrismaClient };
const configuredUrl = process.env.DATABASE_URL || "file:../prisma/sumu-shop.db";
const isPostgresUrl = configuredUrl.startsWith("postgres://") || configuredUrl.startsWith("postgresql://");
const provider = process.env.PRISMA_PROVIDER || (isPostgresUrl ? "postgresql" : "sqlite");

if (provider !== "sqlite" && provider !== "postgresql") throw new Error("PRISMA_PROVIDER must be sqlite or postgresql.");
if (process.env.VERCEL === "1" && provider !== "postgresql") throw new Error("Vercel Admin deployments require the shared hosted PostgreSQL database.");

const databaseUrl = provider === "sqlite" && configuredUrl.startsWith("file:./")
  ? `file:../${configuredUrl.slice("file:./".length)}`
  : configuredUrl;
const adapter = provider === "postgresql"
  ? new PrismaPg({ connectionString: databaseUrl, max: Number(process.env.PG_POOL_MAX || 1), connectionTimeoutMillis: 5_000, idleTimeoutMillis: 10_000 })
  : new PrismaLibSql({ url: databaseUrl });

export const prisma = globalForPrisma.adminPrisma ?? new PrismaClient({ adapter });
if (process.env.NODE_ENV !== "production") globalForPrisma.adminPrisma = prisma;
