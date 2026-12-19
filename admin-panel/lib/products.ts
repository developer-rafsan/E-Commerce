export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  additionalCategories?: string[];
  brand: string;
  price: number;
  oldPrice?: number;
  regularPrice?: number;
  salePrice?: number;
  color: string;
  icon: string;
  image?: string;
  images?: { url: string; alt: string }[];
  description: string;
  featured?: boolean;
  sku?: string | null;
  stock?: number;
  status?: string;
};

export type Category = {
  id?: string;
  slug: string;
  name: string;
  description?: string | null;
  image?: string | null;
  icon: string;
  tint: string;
  sortOrder?: number;
  productCount?: number;
};

export type Brand = {
  id?: string;
  slug: string;
  name: string;
  description?: string | null;
  image?: string | null;
  productCount?: number;
};

export const formatPrice = (price: number) => `\u09F3 ${new Intl.NumberFormat("bn-BD").format(price)}`;
