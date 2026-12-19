import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FaMessage, FaWhatsapp } from "react-icons/fa6";
import { ProductGrid } from "@/components/product-grid";
import { ProductImage } from "@/components/product-image";
import { PurchaseActions } from "@/components/purchase-actions";
import { formatPrice } from "@/data/products";
import { getActiveCategoryBySlug, getActiveProductBySlug, getCatalogProducts } from "@/lib/catalog";
import { shopConfig } from "@/lib/site-config";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getActiveProductBySlug(slug);
  if (!product) return { title: "পণ্য পাওয়া যায়নি | SUMU SHOP", robots: { index: false, follow: false } };
  return {
    title: `${product.name} | SUMU SHOP`,
    description: product.description,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: { type: "website", title: `${product.name} | SUMU SHOP`, description: product.description, images: product.image ? [product.image] : [] },
    twitter: { card: "summary_large_image", title: `${product.name} | SUMU SHOP`, description: product.description, images: product.image ? [product.image] : [] },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getActiveProductBySlug(slug);
  if (!product) notFound();

  const [{ products: relatedProducts }, category] = await Promise.all([
    getCatalogProducts({ category: product.category, sort: "featured", pageSize: 5 }),
    getActiveCategoryBySlug(product.category),
  ]);
  const related = relatedProducts.filter((item) => item.id !== product.id).slice(0, 4);
  const siteUrl = process.env.SITE_URL?.trim() || "http://localhost:4001";
  const canonicalUrl = new URL(`/product/${product.slug}`, siteUrl).toString();
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.sku || undefined,
    image: product.images?.map((image) => new URL(image.url, siteUrl).toString()),
    brand: { "@type": "Brand", name: product.brand },
    offers: {
      "@type": "Offer",
      url: canonicalUrl,
      priceCurrency: "BDT",
      price: String(product.price),
      availability: product.stock && product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    },
  };
  const safeStructuredData = JSON.stringify(structuredData).replace(/</g, "\\u003c");
  const message = encodeURIComponent(`আসসালামু আলাইকুম, ${product.name} পণ্যটি সম্পর্কে জানতে চাই।`);

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-8 sm:px-6">
      <nav aria-label="ব্রেডক্রাম্ব" className="mb-6 text-sm text-gray-500">
        <Link href="/">হোম</Link> / <Link href="/shop">সকল পণ্য</Link> / {category && <><Link href={`/categories/${category.slug}`}>{category.name}</Link> / </>}{product.name}
      </nav>
      <div className="grid gap-8 rounded-3xl border border-[#e8ebe6] bg-white p-4 sm:p-8 lg:grid-cols-2">
        <ProductImage product={product} sizes="(min-width: 1024px) 580px, 90vw" className="aspect-square rounded-2xl text-8xl" />
        <div className="py-3 sm:py-6">
          <span className="rounded-full bg-[#e5efe9] px-3 py-1 text-xs font-bold text-[#167A3C]">{product.brand}</span>
          <h1 className="mt-5 text-3xl font-extrabold text-gray-900">{product.name}</h1>
          <div className="mt-4 flex items-center gap-3">
            <strong className="text-3xl text-[#167A3C]">{formatPrice(product.price)}</strong>
            {product.oldPrice && <del className="text-gray-400">{formatPrice(product.oldPrice)}</del>}
          </div>
          <p className="mt-5 leading-7 text-gray-600">{product.description}</p>
          <p className={`mt-4 text-sm ${product.stock ? "text-[#167A3C]" : "text-[#a90404]"}`}>
            {product.stock ? `স্টকে আছে · ${product.stock} টি` : "এই মুহূর্তে স্টকে নেই"}
          </p>
          <PurchaseActions product={product} />
          <div className="mt-8 border-t border-gray-100 pt-6">
            <h2 className="font-bold">অথবা সরাসরি যোগাযোগ করুন</h2>
            <div className="mt-3 flex flex-wrap gap-3">
              <a href={`${shopConfig.messengerUrl}?ref=${encodeURIComponent(product.slug)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-[#e5efe9] px-4 py-3 font-bold text-[#167A3C]">
                <FaMessage aria-hidden="true" /> Messenger-এ অর্ডার
              </a>
              {shopConfig.whatsappNumber && /^8801[0-9]{9}$/.test(shopConfig.whatsappNumber) && <a href={`https://wa.me/${shopConfig.whatsappNumber}?text=${message}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-[#e5efe9] px-4 py-3 font-bold text-[#167A3C]">
                <FaWhatsapp aria-hidden="true" /> WhatsApp-এ অর্ডার
              </a>}
            </div>
          </div>
        </div>
      </div>
      {related.length > 0 && <section className="py-12"><h2 className="mb-5 text-2xl font-extrabold text-[#167A3C]">একই ক্যাটাগরির পণ্য</h2><ProductGrid products={related} /></section>}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeStructuredData }} />
    </main>
  );
}
