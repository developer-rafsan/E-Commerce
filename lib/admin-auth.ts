import "server-only";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function requireAdmin() {
  const session = await getSession();
  const userId = session?.user?.id;
  if (!userId) redirect("/login?callbackUrl=%2Fadmin");

  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, role: true } });
  if (!user || user.role !== "ADMIN" && user.role !== "SUPER_ADMIN" && user.role !== "MANAGER") notFound();
  return user;
}

export async function getCurrentAdmin() {
  const session = await getSession();
  const userId = session?.user?.id;
  if (!userId) return null;
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, role: true } });
  if (!user || !["ADMIN", "SUPER_ADMIN", "MANAGER"].includes(user.role)) return null;
  return user;
}
