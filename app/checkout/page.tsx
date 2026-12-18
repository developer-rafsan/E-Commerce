import { notFound } from "next/navigation";
import { CheckoutForm } from "@/components/checkout-form";
import { products } from "@/data/products";
import { getSession } from "@/auth";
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
  return <CheckoutForm key={product ?? "cart"} directProductSlug={product} defaultEmail={session?.user?.email ?? ""} />;
}
