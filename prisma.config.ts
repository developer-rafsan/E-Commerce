import { loadEnvConfig } from "@next/env";
import { defineConfig } from "prisma/config";

loadEnvConfig(process.cwd());

const configuredUrl = process.env.DIRECT_URL || process.env.DATABASE_URL || "file:./prisma/sumu-shop.db";
const provider = process.env.PRISMA_PROVIDER || (configuredUrl.startsWith("postgres://") || configuredUrl.startsWith("postgresql://") ? "postgresql" : "sqlite");
if (provider !== "sqlite" && provider !== "postgresql") throw new Error("PRISMA_PROVIDER must be sqlite or postgresql.");

export default defineConfig({
  schema: provider === "postgresql" ? "prisma/schema.postgresql.prisma" : "prisma/schema.prisma",
  migrations: { path: provider === "postgresql" ? "prisma/migrations-postgresql" : "prisma/migrations", seed: "tsx prisma/seed.ts" },
  datasource: { url: configuredUrl },
});
