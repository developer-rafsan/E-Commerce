import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const require = createRequire(import.meta.url);
const { loadEnvConfig } = require("@next/env") as typeof import("@next/env");
loadEnvConfig(repositoryRoot);

async function main() {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Usage: npm run admin:promote -- verified-account@example.com");
  }
  if (process.env.NODE_ENV === "production" && process.env.ADMIN_BOOTSTRAP_ENABLED !== "true") {
    throw new Error("Admin bootstrap is disabled in production. Enable it for this controlled one-time operation.");
  }

  const { prisma } = await import("../lib/prisma");
  try {
    const user = await prisma.user.findUnique({ where: { email }, select: { id: true, emailVerified: true, role: true } });
    if (!user || !user.emailVerified) throw new Error("A registered, email-verified account is required before promotion.");
    await prisma.$transaction([
      prisma.user.update({ where: { id: user.id }, data: { role: "ADMIN" } }),
      prisma.auditLog.create({ data: { actorId: user.id, action: "ADMIN_BOOTSTRAP", entityType: "User", entityId: user.id } }),
    ]);
    console.info("Verified account promoted to ADMIN.");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error("Admin bootstrap failed.", error instanceof Error ? error.message : "Unknown error");
  process.exitCode = 1;
});
