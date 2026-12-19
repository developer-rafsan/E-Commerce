import "server-only";
import { notFound, redirect } from "next/navigation";
import { getAdminSession } from "@admin/auth";
import { prisma } from "@/lib/prisma";

const adminRoles = ["ADMIN", "SUPER_ADMIN", "MANAGER"];

export async function requireAdmin() {
  const session = await getAdminSession();
  const userId = session?.user?.id;
  if (!userId) redirect("/login");

  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, name: true, email: true, role: true } });
  if (!user || !adminRoles.includes(user.role)) notFound();
  return user;
}

export async function getCurrentAdmin() {
  const session = await getAdminSession();
  const userId = session?.user?.id;
  if (!userId) return null;
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, name: true, email: true, role: true } });
  return user && adminRoles.includes(user.role) ? user : null;
}
