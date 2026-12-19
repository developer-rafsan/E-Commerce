"use server";

import { existsSync } from "node:fs";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";
import { toSlug } from "@/lib/catalog";
import { orderTransitions } from "@/lib/order-workflow";
import { sendOrderStatusEmail } from "@/lib/order-confirmation-email";
import { logError } from "@/lib/logger";

export type AdminFormState = { error?: string; saved?: boolean };
const MAX_PRICE = 5_000_000;
const MAX_STOCK = 1_000_000;

function read(formData: FormData, key: string, max = 200) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim().replace(/\u0000/g, "").slice(0, max) : "";
}

function integer(value: string, min: number, max: number) {
  if (!/^\d{1,9}$/.test(value)) return null;
  const result = Number(value);
  return Number.isSafeInteger(result) && result >= min && result <= max ? result : null;
}

function imagePath(value: string) {
  if (!value) return null;
  if (!/^\/images\/products\/[A-Za-z0-9._-]{1,160}\.(?:webp|png|jpe?g|avif)$/i.test(value)) return undefined;
  const publicRoot = path.resolve(process.cwd(), "public");
  const resolved = path.resolve(publicRoot, `.${value}`);
  if (!resolved.startsWith(`${publicRoot}${path.sep}`) || !existsSync(resolved)) return undefined;
  return value;
}

function publicImagePath(value: string) {
  if (!value) return null;
  if (!/^\/images\/[A-Za-z0-9._/-]{1,180}\.(?:webp|png|jpe?g|avif)$/i.test(value) || value.split("/").some((part) => part === "." || part === "..")) return undefined;
  const publicRoot = path.resolve(process.cwd(), "public");
  const resolved = path.resolve(publicRoot, `.${value}`);
  return resolved.startsWith(`${publicRoot}${path.sep}`) && existsSync(resolved) ? value : undefined;
}

function invalidateCatalog(slug?: string) {
  for (const route of ["/", "/shop", "/categories", "/brands", "/admin", "/admin/products", "/admin/categories", "/admin/brands", "/admin/inventory"]) revalidatePath(route);
  if (slug) revalidatePath(`/product/${slug}`);
}

export async function saveProduct(_state: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const admin = await requireAdmin();
  const id = read(formData, "id", 80) || null;
  const name = read(formData, "name", 180);
  const slug = toSlug(read(formData, "slug", 180) || name);
  const description = read(formData, "description", 5000);
  const shortDescription = read(formData, "shortDescription", 300) || null;
  const categoryId = read(formData, "categoryId", 80);
  const brandId = read(formData, "brandId", 80);
  const additionalCategoryIds = [...new Set(formData.getAll("additionalCategoryIds").filter((value): value is string => typeof value === "string" && value.length <= 80 && value !== categoryId))].slice(0, 20);
  const sku = read(formData, "sku", 80).toUpperCase() || null;
  const price = integer(read(formData, "price", 16), 1, MAX_PRICE);
  const rawSalePrice = read(formData, "salePrice", 16);
  const salePrice = rawSalePrice ? integer(rawSalePrice, 1, MAX_PRICE) : null;
  const stock = integer(read(formData, "stock", 16), 0, MAX_STOCK);
  const lowStockThreshold = integer(read(formData, "lowStockThreshold", 16) || "5", 0, MAX_STOCK);
  const requestedStatus = read(formData, "status", 20);
  const status = ["DRAFT", "ACTIVE", "INACTIVE", "ARCHIVED"].includes(requestedStatus) ? requestedStatus : null;
  const featured = formData.get("featured") === "on";
  const image = imagePath(read(formData, "image", 200));

  if (name.length < 2 || slug.length < 2 || !/^[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*$/u.test(slug) || description.length < 5) return { error: "পণ্যের নাম, slug ও বিবরণ যাচাই করুন।" };
  if (price === null || salePrice === undefined || (salePrice !== null && salePrice >= price)) return { error: "মূল্য বা ছাড়ের মূল্য সঠিক নয়। ছাড়ের মূল্য সাধারণ মূল্যের চেয়ে কম হতে হবে।" };
  if ((!id && stock === null) || lowStockThreshold === null || !status) return { error: "স্টক, সতর্কসীমা বা পণ্যের অবস্থা সঠিক নয়।" };
  if (image === undefined) return { error: "ছবির পথ সঠিক নয় বা ফাইলটি public/images/products-এ নেই।" };

  const [category, brand, extraCategories, duplicateSlug, duplicateSku, current] = await Promise.all([
    prisma.category.findFirst({ where: { id: categoryId, status: "ACTIVE" }, select: { id: true } }),
    prisma.brand.findFirst({ where: { id: brandId, status: "ACTIVE" }, select: { id: true } }),
    prisma.category.findMany({ where: { id: { in: additionalCategoryIds }, status: "ACTIVE" }, select: { id: true } }),
    prisma.product.findFirst({ where: { slug, ...(id ? { id: { not: id } } : {}) }, select: { id: true } }),
    sku ? prisma.product.findFirst({ where: { sku, ...(id ? { id: { not: id } } : {}) }, select: { id: true } }) : Promise.resolve(null),
    id ? prisma.product.findUnique({ where: { id }, select: { id: true, slug: true } }) : Promise.resolve(null),
  ]);
  if (!category || !brand) return { error: "সক্রিয় ক্যাটাগরি ও ব্র্যান্ড নির্বাচন করুন।" };
  if (extraCategories.length !== additionalCategoryIds.length) return { error: "অতিরিক্ত ক্যাটাগরির নির্বাচন যাচাই করুন।" };
  if (duplicateSlug) return { error: "এই slug দিয়ে আরেকটি পণ্য আছে।" };
  if (duplicateSku) return { error: "এই SKU অন্য পণ্যে ব্যবহৃত হয়েছে।" };
  if (id && !current) return { error: "পণ্যটি পাওয়া যায়নি।" };

  try {
    const productId = id ?? `admin-${randomUUID()}`;
    await prisma.$transaction(async (transaction) => {
      if (current) {
        await transaction.product.update({
          where: { id: current.id },
          data: {
            name, slug, shortDescription, description, price, salePrice, currentPrice: salePrice ?? price, currency: "BDT", status, sku, featured, categoryId, brandId,
            categories: { deleteMany: {}, create: extraCategories.map((item) => ({ categoryId: item.id })) },
            images: { deleteMany: {}, ...(image ? { create: [{ url: image, alt: name, isPrimary: true, sortOrder: 0 }] } : {}) },
            inventory: { upsert: { create: { quantity: stock ?? 0, lowStockThreshold }, update: { lowStockThreshold } } },
          },
        });
      } else {
        await transaction.product.create({
          data: {
            id: productId, name, slug, shortDescription, description, price, salePrice, currentPrice: salePrice ?? price, currency: "BDT", status, sku, featured, categoryId, brandId,
            categories: { create: extraCategories.map((item) => ({ categoryId: item.id })) },
            ...(image ? { images: { create: [{ url: image, alt: name, isPrimary: true, sortOrder: 0 }] } } : {}),
            inventory: { create: { quantity: stock ?? 0, lowStockThreshold } },
          },
        });
      }
      await transaction.auditLog.create({ data: { actorId: admin.id, action: current ? "PRODUCT_UPDATED" : "PRODUCT_CREATED", entityType: "Product", entityId: productId } });
    });
    invalidateCatalog(current?.slug);
    invalidateCatalog(slug);
    return { saved: true };
  } catch (error) {
    logError("admin.product.save_failed", error);
    return { error: "পণ্য সংরক্ষণ করা যায়নি। তথ্য বা SKU যাচাই করে আবার চেষ্টা করুন।" };
  }
}

export async function archiveProduct(formData: FormData) {
  const admin = await requireAdmin();
  const id = read(formData, "id", 80);
  if (!id) return;
  const product = await prisma.product.findUnique({ where: { id }, select: { id: true, slug: true, status: true } });
  if (!product) return;
  await prisma.$transaction([
    prisma.product.update({ where: { id }, data: { status: "ARCHIVED" } }),
    prisma.auditLog.create({ data: { actorId: admin.id, action: "PRODUCT_ARCHIVED", entityType: "Product", entityId: id } }),
  ]);
  invalidateCatalog(product.slug);
}

export async function adjustInventory(_state: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const admin = await requireAdmin();
  const productId = read(formData, "productId", 80);
  const quantity = integer(read(formData, "quantity", 16), 0, MAX_STOCK);
  const threshold = integer(read(formData, "lowStockThreshold", 16) || "5", 0, MAX_STOCK);
  if (!productId || quantity === null || threshold === null) return { error: "স্টকের তথ্য সঠিক নয়।" };
  try {
    const updated = await prisma.$transaction(async (transaction) => {
    const inventory = await transaction.inventory.findUnique({ where: { productId }, select: { id: true } });
    if (!inventory) return false;
    await transaction.inventory.update({ where: { productId }, data: { quantity, lowStockThreshold: threshold } });
    await transaction.auditLog.create({ data: { actorId: admin.id, action: "INVENTORY_ADJUSTED", entityType: "Product", entityId: productId, metadata: JSON.stringify({ quantity, lowStockThreshold: threshold }) } });
    return true;
    });
    if (!updated) return { error: "পণ্যের ইনভেন্টরি পাওয়া যায়নি।" };
    invalidateCatalog();
    return { saved: true };
  } catch (error) { logError("admin.inventory.update_failed", error); return { error: "স্টক আপডেট করা যায়নি।" }; }
}

export async function saveCategory(_state: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const admin = await requireAdmin();
  const id = read(formData, "id", 80);
  const name = read(formData, "name", 120);
  const slug = toSlug(read(formData, "slug", 120) || name);
  const description = read(formData, "description", 1000) || null;
  const image = publicImagePath(read(formData, "image", 200));
  const sortOrder = integer(read(formData, "sortOrder", 12) || "0", 0, 100_000);
  if (name.length < 2 || !slug || sortOrder === null || image === undefined) return { error: "ক্যাটাগরির তথ্য যাচাই করুন।" };
  const duplicate = await prisma.category.findFirst({ where: { slug, ...(id ? { id: { not: id } } : {}) }, select: { id: true } });
  if (duplicate) return { error: "এই slug দিয়ে আরেকটি ক্যাটাগরি আছে।" };
  try {
    const data = { name, slug, description, image, sortOrder };
    if (id) await prisma.category.update({ where: { id }, data });
    else await prisma.category.create({ data });
    await prisma.auditLog.create({ data: { actorId: admin.id, action: id ? "CATEGORY_UPDATED" : "CATEGORY_CREATED", entityType: "Category", entityId: id ?? slug } });
    invalidateCatalog();
    return { saved: true };
  } catch (error) { logError("admin.category.save_failed", error); return { error: "ক্যাটাগরি সংরক্ষণ করা যায়নি।" }; }
}

export async function setCategoryStatus(formData: FormData) {
  const admin = await requireAdmin();
  const id = read(formData, "id", 80);
  const status = read(formData, "status", 20);
  if (!id || !["ACTIVE", "INACTIVE"].includes(status)) return;
  await prisma.$transaction([
    prisma.category.update({ where: { id }, data: { status } }),
    prisma.auditLog.create({ data: { actorId: admin.id, action: "CATEGORY_STATUS_CHANGED", entityType: "Category", entityId: id, metadata: JSON.stringify({ status }) } }),
  ]);
  invalidateCatalog();
}

export async function saveBrand(_state: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const admin = await requireAdmin();
  const id = read(formData, "id", 80);
  const name = read(formData, "name", 120);
  const slug = toSlug(read(formData, "slug", 120) || name);
  const description = read(formData, "description", 1000) || null;
  const image = publicImagePath(read(formData, "image", 200));
  if (name.length < 2 || !slug || image === undefined) return { error: "ব্র্যান্ডের তথ্য যাচাই করুন।" };
  const duplicate = await prisma.brand.findFirst({ where: { slug, ...(id ? { id: { not: id } } : {}) }, select: { id: true } });
  if (duplicate) return { error: "এই slug দিয়ে আরেকটি ব্র্যান্ড আছে।" };
  try {
    const data = { name, slug, description, image };
    if (id) await prisma.brand.update({ where: { id }, data });
    else await prisma.brand.create({ data });
    await prisma.auditLog.create({ data: { actorId: admin.id, action: id ? "BRAND_UPDATED" : "BRAND_CREATED", entityType: "Brand", entityId: id ?? slug } });
    invalidateCatalog();
    return { saved: true };
  } catch (error) { logError("admin.brand.save_failed", error); return { error: "ব্র্যান্ড সংরক্ষণ করা যায়নি।" }; }
}

export async function changeOrderStatus(formData: FormData) {
  const admin = await requireAdmin();
  const orderId = read(formData, "orderId", 80);
  const nextStatus = read(formData, "status", 20);
  const note = read(formData, "note", 300) || null;
  if (!orderId || !Object.hasOwn(orderTransitions, nextStatus)) return;
  try {
    const notification = await prisma.$transaction(async (transaction) => {
      const order = await transaction.order.findUnique({ where: { id: orderId }, include: { items: true } });
      if (!order || !orderTransitions[order.status]?.includes(nextStatus)) throw new Error("Invalid order status transition.");
      const updated = await transaction.order.updateMany({ where: { id: orderId, status: order.status }, data: { status: nextStatus } });
      if (updated.count !== 1) throw new Error("Order status was concurrently changed.");
      if (nextStatus === "CANCELLED") {
        for (const item of order.items) {
          await transaction.inventory.updateMany({ where: { productId: item.productId }, data: { quantity: { increment: item.quantity } } });
        }
      }
      await transaction.orderStatusHistory.create({ data: { orderId, fromStatus: order.status, toStatus: nextStatus, changedById: admin.id, note } });
      await transaction.auditLog.create({ data: { actorId: admin.id, action: "ORDER_STATUS_CHANGED", entityType: "Order", entityId: orderId, metadata: JSON.stringify({ fromStatus: order.status, toStatus: nextStatus }) } });
      return { id: order.id, orderNumber: order.orderNumber, email: order.email, name: order.name, total: order.total, status: nextStatus };
    }, { maxWait: 5_000, timeout: 10_000 });
    await sendOrderStatusEmail(notification);
    revalidatePath("/admin/orders");
    revalidatePath("/admin");
    revalidatePath("/profile");
  } catch (error) {
    logError("admin.order.status_update_failed", error);
  }
}

export async function saveDeliveryRule(_state: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const admin = await requireAdmin();
  const id = read(formData, "id", 80);
  const name = read(formData, "name", 100);
  const district = read(formData, "district", 100) || null;
  const area = read(formData, "area", 100) || null;
  const deliveryCharge = integer(read(formData, "deliveryCharge", 16), 0, MAX_PRICE);
  const freeValue = read(formData, "freeOverSubtotal", 16);
  const freeOverSubtotal = freeValue ? integer(freeValue, 1, MAX_PRICE) : null;
  const priority = integer(read(formData, "priority", 8) || "0", 0, 100_000);
  if (name.length < 2 || deliveryCharge === null || priority === null || (freeValue && freeOverSubtotal === null)) return { error: "ডেলিভারি রুলের তথ্য যাচাই করুন।" };
  try {
    const data = { name, district, area, deliveryCharge, freeOverSubtotal, priority, active: true };
    const rule = id ? await prisma.deliveryRule.update({ where: { id }, data }) : await prisma.deliveryRule.create({ data });
    await prisma.auditLog.create({ data: { actorId: admin.id, action: id ? "DELIVERY_RULE_UPDATED" : "DELIVERY_RULE_CREATED", entityType: "DeliveryRule", entityId: rule.id } });
    revalidatePath("/admin/settings");
    return { saved: true };
  } catch (error) { logError("admin.delivery_rule.save_failed", error); return { error: "ডেলিভারি রুল সংরক্ষণ করা যায়নি।" }; }
}

export async function setDeliveryRuleStatus(formData: FormData) {
  const admin = await requireAdmin();
  const id = read(formData, "id", 80);
  const active = formData.get("active") === "true";
  if (!id) return;
  await prisma.$transaction([
    prisma.deliveryRule.update({ where: { id }, data: { active } }),
    prisma.auditLog.create({ data: { actorId: admin.id, action: "DELIVERY_RULE_STATUS_CHANGED", entityType: "DeliveryRule", entityId: id, metadata: JSON.stringify({ active }) } }),
  ]);
  revalidatePath("/admin/settings");
}
