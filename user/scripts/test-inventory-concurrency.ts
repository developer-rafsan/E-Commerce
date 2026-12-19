import path from "node:path";
import { loadEnvConfig } from "@next/env";

async function run() {
  loadEnvConfig(path.resolve(process.cwd(), ".."));
  process.env.SUMU_APP_CONTEXT = "user";
  const { prisma } = await import("../lib/prisma");

  try {
    if (process.env.NODE_ENV === "production") throw new Error("Concurrency checks are disabled in production.");
    const product = await prisma.product.findFirst({ where: { status: "ACTIVE" }, select: { id: true } });
    if (!product) throw new Error("Seed the isolated test database before running the inventory check.");
    const original = await prisma.inventory.findUnique({ where: { productId: product.id }, select: { quantity: true } });
    if (!original) throw new Error("The test product has no inventory row.");

    try {
    await prisma.inventory.update({ where: { productId: product.id }, data: { quantity: 1 } });
    const reserveOne = () => prisma.$transaction(async (transaction) => transaction.inventory.updateMany({
      where: { productId: product.id, quantity: { gte: 1 } },
      data: { quantity: { decrement: 1 } },
    }), { maxWait: 5_000, timeout: 10_000, isolationLevel: "Serializable" });
    const attempts = await Promise.allSettled([reserveOne(), reserveOne()]);
    const successfulReservations = attempts.reduce((count, attempt) => count + (attempt.status === "fulfilled" ? attempt.value.count : 0), 0);
    const finalInventory = await prisma.inventory.findUnique({ where: { productId: product.id }, select: { quantity: true } });
    if (successfulReservations !== 1 || finalInventory?.quantity !== 0) {
      throw new Error("Concurrent stock reservation sold more than the one item available.");
    }
    console.info("Inventory compare-and-decrement passed: exactly one concurrent request reserved the final item.");
    } finally {
      await prisma.inventory.update({ where: { productId: product.id }, data: { quantity: original.quantity } });
    }
  } finally {
    await prisma.$disconnect();
  }
}

run().catch((error: unknown) => {
  console.error("Inventory concurrency check failed.", error instanceof Error ? error.message : "Unknown error");
  process.exitCode = 1;
});
