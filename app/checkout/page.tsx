import { notFound } from "next/navigation";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "COD অর্ডার | SUMU SHOP", robots: { index: false, follow: false } };

import { CheckoutForm } from "@/components/checkout-form";
import { getSession } from "@/auth";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { getActiveProductBySlug } from "@/lib/catalog";
export const dynamic = "force-dynamic";

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ product?: string | string[] }>;
}) {
  const { product } = await searchParams;

  if (product !== undefined && typeof product !== "string") {
    notFound();
  }
  const directProduct = typeof product === "string" ? await getActiveProductBySlug(product) : undefined;
  if (typeof product === "string" && !directProduct) notFound();

  const session = await getSession();
  const customer = session?.user?.id
    ? await prisma.user.findUnique({ where: { id: session.user.id }, select: { name: true, phone: true, district: true, area: true, address: true } })
    : null;
  return <CheckoutForm key={product ?? "cart"} directProduct={directProduct ?? undefined} defaultEmail={session?.user?.email ?? ""} defaultDetails={customer ?? undefined} requestKey={randomUUID()} />;
}
