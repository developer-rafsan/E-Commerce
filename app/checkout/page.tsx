import { notFound } from "next/navigation";
import { CheckoutForm } from "@/components/checkout-form";
import { products } from "@/data/products";

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ product?: string | string[] }>;
}) {
  const { product } = await searchParams;

  if (product !== undefined && (typeof product !== "string" || !products.some(item => item.slug === product))) {
    notFound();
  }

  return <CheckoutForm key={product ?? "cart"} directProductSlug={product} />;
}
