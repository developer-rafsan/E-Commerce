import { notFound } from "next/navigation";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "COD অর্ডার | SUMU SHOP", robots: { index: false, follow: false } };

import { CheckoutForm } from "@/components/checkout-form";
import { products } from "@/data/products";
import { getSession } from "@/auth";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
export const dynamic = "force-dynamic";

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ product?: string | string[] }>;
}) {
  const { product } = await searchParams;

  if (product !== undefined && (typeof product !== "string" || !products.some(item => item.slug === product))) {
    notFound();
  }

  const session = await getSession();
  const customer = session?.user?.id
    ? await prisma.user.findUnique({ where: { id: session.user.id }, select: { name: true, phone: true, district: true, area: true, address: true } })
    : null;
  return <CheckoutForm key={product ?? "cart"} directProductSlug={product} defaultEmail={session?.user?.email ?? ""} defaultDetails={customer ?? undefined} requestKey={randomUUID()} />;
}
