import { Product } from "@/data/products";
import { ProductCard } from "@/components/product-card";
export function ProductGrid({products}:{products:Product[]}){if(!products.length)return <p className="rounded-2xl bg-white p-8 text-center text-gray-500">এখন কোনো পণ্য পাওয়া যায়নি।</p>;return <div data-component="product-grid" className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">{products.map(p=><ProductCard key={p.id} product={p}/>)}</div>}
