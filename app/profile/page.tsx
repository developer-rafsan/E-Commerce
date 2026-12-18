import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ProfileDashboard } from "@/components/profile/profile-dashboard";
import { getSession, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "আমার প্রোফাইল | SUMU SHOP", robots: { index: false, follow: false } };

export default async function ProfilePage() {
  const session = await getSession();
  if (!session?.user?.id) redirect("/login");
  const verifiedEmail = session.user.email?.trim().toLowerCase();
  if (session.user.emailIsVerified && verifiedEmail) {
    await prisma.order.updateMany({
      where: { email: verifiedEmail, userId: null, status: "PLACED" },
      data: { userId: session.user.id },
    });
  }
  const [customer, orders] = await Promise.all([
    prisma.user.findUnique({ where: { id: session.user.id }, select: { name: true, phone: true, district: true, area: true, address: true } }),
    prisma.order.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: { id: true, createdAt: true, status: true, confirmationEmailStatus: true, subtotal: true, items: { select: { id: true, productSlug: true, productName: true, unitPrice: true, quantity: true } } },
    }),
  ]);
  const user = { name: customer?.name ?? session.user.name, email: session.user.email, image: session.user.image, username: session.user.username, provider: session.user.provider, phone: customer?.phone, district: customer?.district, area: customer?.area, address: customer?.address };
  async function logout() {
    "use server";
    await signOut({ redirectTo: "/login" });
  }
  return <ProfileDashboard user={user} orders={orders.map(order => ({ ...order, createdAt: order.createdAt.toISOString() }))} logoutAction={logout} />;
}
