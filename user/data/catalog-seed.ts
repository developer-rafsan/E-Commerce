export type Product = { id: string; slug: string; name: string; category: string; additionalCategories?: string[]; brand: string; price: number; oldPrice?: number; color: string; icon: string; image?: string; description: string; featured?: boolean; };
export const categories = [
  { slug: "home-living", name: "ঘর ও জীবন", icon: "⌂", tint: "#e8eee1" },
  { slug: "beauty-care", name: "বিউটি ও কেয়ার", icon: "✿", tint: "#f7e8e8" },
  { slug: "fashion", name: "ফ্যাশন", icon: "◇", tint: "#f4ecdf" },
  { slug: "gadgets", name: "গ্যাজেট", icon: "⌁", tint: "#e5edf5" },
  { slug: "kitchen", name: "কিচেন", icon: "♨", tint: "#f3eadc" },
  { slug: "lighting", name: "লাইটিং", icon: "☼", tint: "#f4ecdf" },
  { slug: "bags-pouches", name: "ব্যাগ ও পাউচ", icon: "▱", tint: "#f4ecdf" },
  { slug: "personal-care", name: "পার্সোনাল কেয়ার", icon: "✿", tint: "#f7e8e8" },
  { slug: "storage", name: "স্টোরেজ ও অর্গানাইজার", icon: "▣", tint: "#e8eee1" },
  { slug: "travel-accessories", name: "ট্রাভেল অ্যাক্সেসরিজ", icon: "☕", tint: "#e5edf5" },
];
export const products: Product[] = [
  { id:"p1",additionalCategories:["lighting"],slug:"minimal-table-lamp",image:"/images/products/minimal-table-lamp.webp",name:"মিনিমাল টেবিল ল্যাম্প",category:"home-living",brand:"NOVA Home",price:1250,oldPrice:1490,color:"#eadcc8",icon:"☼",description:"নরম আলো আর সিম্পল ডিজাইন—ঘর বা কাজের টেবিলের জন্য সুন্দর পছন্দ।",featured:true },
  { id:"p2",additionalCategories:["personal-care"],slug:"soft-care-set",image:"/images/products/soft-care-set.webp",name:"সফট কেয়ার সেট",category:"beauty-care",brand:"SUMU Care",price:850,color:"#e9d9d6",icon:"✿",description:"দৈনন্দিন ব্যবহারের জন্য সহজ ও যত্নশীল কেয়ার সেট।",featured:true },
  { id:"p3",additionalCategories:["bags-pouches"],slug:"daily-tote-bag",image:"/images/products/daily-tote-bag.webp",name:"ডেইলি টোট ব্যাগ",category:"fashion",brand:"Everyday",price:1090,oldPrice:1290,color:"#ded9cc",icon:"▱",description:"প্রতিদিনের ব্যবহার ও প্রয়োজনীয় জিনিস রাখার জন্য হালকা টোট ব্যাগ।",featured:true },
  { id:"p4",additionalCategories:["storage"],slug:"kitchen-organizer",image:"/images/products/kitchen-organizer.webp",name:"কিচেন অর্গানাইজার",category:"kitchen",brand:"NOVA Home",price:650,color:"#dfe6dc",icon:"▤",description:"রান্নাঘরের প্রয়োজনীয় জিনিস গুছিয়ে রাখতে ব্যবহারিক অর্গানাইজার।",featured:true },
  { id:"p5",additionalCategories:["travel-accessories"],slug:"travel-mug",image:"/images/products/travel-mug.webp",name:"ট্রাভেল মগ",category:"gadgets",brand:"Urban Living",price:550,color:"#dbe4e7",icon:"☕",description:"চলতি পথে পানীয় সঙ্গে রাখার জন্য ব্যবহারিক ট্রাভেল মগ।" },
  { id:"p6",additionalCategories:["bags-pouches"],slug:"beauty-pouch",image:"/images/products/beauty-pouch.webp",name:"সফট টাচ কসমেটিক পাউচ",category:"beauty-care",brand:"Glow Studio",price:690,color:"#ead8d8",icon:"▰",description:"ব্যাগে গুছিয়ে কসমেটিকস রাখার জন্য নরম পাউচ।" },
  { id:"p7",additionalCategories:["lighting"],slug:"home-decor-lamp",image:"/images/products/home-decor-lamp.webp",name:"হোম ডেকর ল্যাম্প",category:"home-living",brand:"NOVA Home",price:1550,oldPrice:1790,color:"#e7dfca",icon:"◉",description:"ঘরের কোণায় উষ্ণ আবহ তৈরি করার জন্য সাজসজ্জার ল্যাম্প।" },
  { id:"p8",additionalCategories:["personal-care"],slug:"care-brush",image:"/images/products/care-brush.webp",name:"ডেইলি কেয়ার ব্রাশ",category:"beauty-care",brand:"SUMU Care",price:450,color:"#e5d9cf",icon:"✣",description:"দৈনন্দিন রুটিনের জন্য আরামদায়ক হ্যান্ডেলসহ কেয়ার ব্রাশ।" },
  { id:"p9",additionalCategories:["storage"],slug:"storage-box",image:"/images/products/storage-box.webp",name:"মাল্টি ইউজ স্টোরেজ বক্স",category:"home-living",brand:"Everyday",price:790,color:"#d9e2d6",icon:"▣",description:"ছোটখাটো জিনিস গুছিয়ে রাখার জন্য কমপ্যাক্ট স্টোরেজ বক্স।" },
  { id:"p10",slug:"kitchen-tool-set",image:"/images/products/kitchen-tool-set.webp",name:"কিচেন টুল সেট",category:"kitchen",brand:"NOVA Home",price:990,color:"#e8dfd4",icon:"♨",description:"রান্নাঘরের দৈনন্দিন কাজে লাগবে এমন টুল সেট।" },
  { id:"p11",slug:"ceramic-mug-set",image:"/images/products/ceramic-mug-set.webp",name:"সেরামিক মগ সেট",category:"kitchen",brand:"NOVA Home",price:690,color:"#e9eee5",icon:"☕",description:"চা ও কফির জন্য দুইটি সুন্দর সেরামিক মগ।" },
  { id:"p12",slug:"foldable-phone-stand",image:"/images/products/foldable-phone-stand.webp",name:"ফোল্ডেবল ফোন স্ট্যান্ড",category:"gadgets",additionalCategories:["travel-accessories"],brand:"Urban Living",price:490,color:"#e1e6e7",icon:"▯",description:"ডেস্কে ফোন রাখার জন্য কমপ্যাক্ট ভাঁজযোগ্য স্ট্যান্ড।" },
  { id:"p13",slug:"cotton-daily-pouch",image:"/images/products/cotton-daily-pouch.webp",name:"কটন ডেইলি পাউচ",category:"fashion",additionalCategories:["bags-pouches"],brand:"Everyday",price:390,color:"#e1e8d9",icon:"▱",description:"দৈনন্দিন ছোট প্রয়োজনীয় জিনিস গুছিয়ে রাখার কটন পাউচ।" },
  { id:"p14",slug:"wooden-serving-tray",image:"/images/products/wooden-serving-tray.webp",name:"উডেন সার্ভিং ট্রে",category:"kitchen",brand:"NOVA Home",price:890,color:"#eee1d1",icon:"▣",description:"চা, নাশতা ও খাবার পরিবেশনের জন্য কাঠের ট্রে।" },
];
export const brandsFromProducts = [...new Set(products.map((product) => product.brand))];

function validateCatalog(catalog: Product[]) {
  const ids = new Set<string>();
  const slugs = new Set<string>();
  const categorySlugs = new Set(categories.map(category => category.slug));

  for (const product of catalog) {
    if (!product.id || ids.has(product.id)) throw new Error("Product catalog contains a missing or duplicate id.");
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(product.slug) || slugs.has(product.slug)) throw new Error("Product catalog contains an invalid or duplicate slug.");
    if (!Number.isSafeInteger(product.price) || product.price < 1 || product.price > 5_000_000) throw new Error(`Product ${product.slug} has an invalid price.`);
    if (product.oldPrice !== undefined && (!Number.isSafeInteger(product.oldPrice) || product.oldPrice <= product.price || product.oldPrice > 5_000_000)) throw new Error(`Product ${product.slug} has an invalid sale price.`);
    if (!product.name.trim() || !product.brand.trim() || !product.description.trim()) throw new Error(`Product ${product.slug} is missing required content.`);
    if (!categorySlugs.has(product.category) || product.additionalCategories?.some(slug => !categorySlugs.has(slug))) throw new Error(`Product ${product.slug} references an unknown category.`);
    if (product.image && !product.image.startsWith("/images/products/")) throw new Error(`Product ${product.slug} has an unsupported image path.`);

    ids.add(product.id);
    slugs.add(product.slug);
  }
}

validateCatalog(products);

export const formatPrice = (price: number) => `৳ ${new Intl.NumberFormat("bn-BD").format(price)}`;
