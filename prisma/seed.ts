import { brandsFromProducts, categories, products } from "../user/data/catalog-seed";
import { prisma } from "../user/lib/prisma";

function slugify(value: string) {
  return value.normalize("NFKC").toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
}

async function seed() {
  if (process.env.NODE_ENV === "production" || process.env.ALLOW_DEMO_SEED !== "true") {
    throw new Error("Demo catalog seeding is disabled. Set ALLOW_DEMO_SEED=true outside production to continue.");
  }

  const categoryIds = new Map<string, string>();
  for (const [sortOrder, category] of categories.entries()) {
    const saved = await prisma.category.upsert({
      where: { slug: category.slug },
      create: { ...category, status: "ACTIVE", sortOrder },
      update: { name: category.name, icon: category.icon, tint: category.tint, status: "ACTIVE", sortOrder },
      select: { id: true },
    });
    categoryIds.set(category.slug, saved.id);
  }

  const brandIds = new Map<string, string>();
  for (const name of brandsFromProducts) {
    const saved = await prisma.brand.upsert({
      where: { slug: slugify(name) },
      create: { name, slug: slugify(name), status: "ACTIVE" },
      update: { name, status: "ACTIVE" },
      select: { id: true },
    });
    brandIds.set(name, saved.id);
  }

  for (const item of products) {
    const categoryId = categoryIds.get(item.category);
    const brandId = brandIds.get(item.brand);
    if (!categoryId || !brandId) throw new Error(`Seed product ${item.slug} has an invalid category or brand.`);

    const extraCategories = (item.additionalCategories ?? []).map((slug) => {
      const id = categoryIds.get(slug);
      if (!id) throw new Error(`Seed product ${item.slug} has an unknown related category.`);
      return { categoryId: id };
    });
    const image = item.image
      ? [{ url: item.image, alt: item.name, sortOrder: 0, isPrimary: true }]
      : [];

    await prisma.product.upsert({
      where: { id: item.id },
      create: {
        id: item.id,
        name: item.name,
        slug: item.slug,
        shortDescription: item.description.slice(0, 180),
        description: item.description,
        price: item.oldPrice ?? item.price,
        salePrice: item.oldPrice ? item.price : null,
        currentPrice: item.price,
        currency: "BDT",
        status: "ACTIVE",
        featured: Boolean(item.featured),
        color: item.color,
        icon: item.icon,
        categoryId,
        brandId,
        categories: { create: extraCategories },
        images: { create: image },
        inventory: { create: { quantity: 25, lowStockThreshold: 5 } },
      },
      update: {
        name: item.name,
        slug: item.slug,
        shortDescription: item.description.slice(0, 180),
        description: item.description,
        price: item.oldPrice ?? item.price,
        salePrice: item.oldPrice ? item.price : null,
        currentPrice: item.price,
        currency: "BDT",
        status: "ACTIVE",
        featured: Boolean(item.featured),
        color: item.color,
        icon: item.icon,
        categoryId,
        brandId,
        categories: { deleteMany: {}, create: extraCategories },
        images: { deleteMany: {}, create: image },
      },
    });
  }

  if (!await prisma.deliveryRule.findFirst()) {
    await prisma.deliveryRule.create({ data: {
      name: "Local demo fallback (replace before launch)",
      deliveryCharge: 70,
      priority: 0,
      active: true,
    } });
  }

  console.info(`Seeded ${categories.length} categories, ${brandIds.size} brands, and ${products.length} demo products. Existing inventory and delivery rules were preserved.`);
}

seed()
  .catch((error: unknown) => {
    console.error("Demo seed failed.", error instanceof Error ? error.message : "Unknown error");
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
