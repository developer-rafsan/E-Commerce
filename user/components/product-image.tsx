import Image from "next/image";
import type { Product } from "@/data/products";

type ProductImageProps = {
  product: Product;
  sizes: string;
  className?: string;
};

export function ProductImage({ product, sizes, className = "" }: ProductImageProps) {
  return (
    <div className={`relative flex min-w-0 items-center justify-center overflow-hidden ${className}`} style={{ backgroundColor: product.image ? "#f7f5f1" : product.color }}>
      {product.image ? (
        <Image src={product.image} alt={product.name} fill sizes={sizes} className="object-contain" />
      ) : (
        <span aria-hidden="true">{product.icon}</span>
      )}
    </div>
  );
}
