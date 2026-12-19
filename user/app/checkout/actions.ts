"use server";

import { randomUUID } from "node:crypto";
import type { Prisma } from "../../../generated/prisma/client";
import { getSession } from "@/auth";
import { prisma } from "@/lib/prisma";
import { reserveEmailAttempt } from "@/lib/email-rate-limit";
import { sendOrderConfirmationEmail } from "@/lib/order-confirmation-email";
import { logError } from "@/lib/logger";

type CheckoutField = "name" | "email" | "phone" | "district" | "area" | "address";
export type CheckoutActionState = {
  error?: string;
  fieldErrors?: Partial<Record<CheckoutField, string>>;
  success?: {
    orderId: string;
    orderNumber: string;
    subtotal: number;
    deliveryCharge: number;
    total: number;
    items: { id: string; quantity: number }[];
    accountOrder: boolean;
    emailSent: boolean;
  };
};

type CheckoutFields = CheckoutField | "notes";
type CheckoutOrderItem = {
  productId: string;
  productSlug: string;
  productName: string;
  productImage: string | null;
  unitPrice: number;
  quantity: number;
};

class CheckoutError extends Error {
  constructor(readonly kind: "invalid-product" | "stock" | "delivery" | "duplicate") {
    super(kind);
  }
}

function readField(formData: FormData, name: CheckoutFields, maxLength: number) {
  const value = formData.get(name);
  if (typeof value !== "string") return "";
  return value.trim().replace(/\u0000/g, "").slice(0, maxLength);
}

function itemSignature(items: Array<{ productId: string; quantity: number }>) {
  return items.map(({ productId, quantity }) => `${productId}:${quantity}`).sort().join("|");
}

function normalizeLocation(value: string) {
  return value.normalize("NFC").trim().replace(/\s+/g, " ").toLocaleLowerCase("bn-BD");
}

async function getDeliveryCharge(transaction: Prisma.TransactionClient, district: string, area: string, subtotal: number) {
  const rules = await transaction.deliveryRule.findMany({ where: { active: true }, take: 200 });
  const normalizedDistrict = normalizeLocation(district);
  const normalizedArea = normalizeLocation(area);
  const matches = rules.filter((rule) =>
    (!rule.district || normalizeLocation(rule.district) === normalizedDistrict) &&
    (!rule.area || normalizeLocation(rule.area) === normalizedArea)
  ).sort((a, b) => {
    const specificity = Number(Boolean(b.district)) + Number(Boolean(b.area)) - Number(Boolean(a.district)) - Number(Boolean(a.area));
    return specificity || b.priority - a.priority || a.createdAt.getTime() - b.createdAt.getTime();
  });
  const rule = matches[0];
  if (!rule || !Number.isSafeInteger(rule.deliveryCharge) || rule.deliveryCharge < 0) throw new CheckoutError("delivery");
  return rule.freeOverSubtotal !== null && subtotal >= rule.freeOverSubtotal ? 0 : rule.deliveryCharge;
}

function successFromOrder(order: {
  id: string;
  orderNumber: string | null;
  email: string;
  userId: string | null;
  subtotal: number;
  deliveryCharge: number;
  total: number;
  confirmationEmailStatus: string;
  items: Array<{ productId: string; quantity: number }>;
}) {
  return {
    orderId: order.id,
    orderNumber: order.orderNumber ?? order.id,
    subtotal: order.subtotal,
    deliveryCharge: order.deliveryCharge,
    total: order.total,
    items: order.items.map((item) => ({ id: item.productId, quantity: item.quantity })),
    accountOrder: Boolean(order.userId),
    emailSent: order.confirmationEmailStatus === "SENT",
  };
}

export async function createCodOrder(_state: CheckoutActionState, formData: FormData): Promise<CheckoutActionState> {
  if (process.env.NODE_ENV === "production" && (process.env.COD_ORDERS_ENABLED !== "true" || process.env.CATALOG_APPROVED !== "true")) {
    return { error: "অনলাইন অর্ডার সাময়িকভাবে বন্ধ আছে। সহায়তার জন্য কাস্টমার সাপোর্টে যোগাযোগ করুন।" };
  }

  const rawRequestKey = formData.get("requestKey");
  if (typeof rawRequestKey !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(rawRequestKey)) {
    return { error: "চেকআউটের অনুরোধটি যাচাই করা যায়নি। পৃষ্ঠা রিফ্রেশ করে আবার চেষ্টা করুন।" };
  }

  const name = readField(formData, "name", 100);
  const email = readField(formData, "email", 254).toLowerCase();
  const phone = readField(formData, "phone", 24).replace(/[\s()-]/g, "");
  const district = readField(formData, "district", 100);
  const area = readField(formData, "area", 100);
  const address = readField(formData, "address", 500);
  const notes = readField(formData, "notes", 500);
  const rawItems = formData.get("items");

  const fieldErrors: NonNullable<CheckoutActionState["fieldErrors"]> = {};
  if (name.length < 2) fieldErrors.name = "কমপক্ষে ২ অক্ষরের নাম লিখুন।";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fieldErrors.email = "সঠিক ইমেইল ঠিকানা লিখুন।";
  if (!/^\+?(?:88)?01[3-9]\d{8}$/.test(phone)) fieldErrors.phone = "১১ সংখ্যার সঠিক বাংলাদেশি মোবাইল নম্বর লিখুন।";
  if (district.length < 2) fieldErrors.district = "জেলার নাম লিখুন।";
  if (area.length < 2) fieldErrors.area = "এলাকার নাম লিখুন।";
  if (address.length < 8) fieldErrors.address = "কমপক্ষে ৮ অক্ষরের বিস্তারিত ঠিকানা লিখুন।";
  if (Object.keys(fieldErrors).length) return { error: "চিহ্নিত তথ্যগুলো ঠিক করে আবার চেষ্টা করুন।", fieldErrors };
  if (typeof rawItems !== "string" || rawItems.length > 6000) return { error: "কার্টের তথ্য যাচাই করা যায়নি। পৃষ্ঠা রিফ্রেশ করে আবার চেষ্টা করুন।" };

  let requestedItems: unknown;
  try { requestedItems = JSON.parse(rawItems); }
  catch { return { error: "কার্টের পণ্যগুলো যাচাই করা যায়নি। পৃষ্ঠা রিফ্রেশ করে আবার চেষ্টা করুন।" }; }
  if (!Array.isArray(requestedItems) || requestedItems.length < 1 || requestedItems.length > 30) return { error: "কার্ট খালি বা সঠিক নয়।" };

  const quantities = new Map<string, number>();
  for (const item of requestedItems) {
    if (!item || typeof item !== "object" || !("id" in item) || !("quantity" in item)) return { error: "কার্টের পণ্যগুলো সঠিক নয়।" };
    const { id, quantity } = item as { id: unknown; quantity: unknown };
    if (typeof id !== "string" || !/^[a-zA-Z0-9_-]{1,80}$/.test(id) || !Number.isSafeInteger(quantity) || (quantity as number) < 1 || (quantity as number) > 99 || quantities.has(id)) {
      return { error: "কার্টের পণ্যগুলো সঠিক নয়।" };
    }
    quantities.set(id, quantity as number);
  }

  const requestedSignature = itemSignature([...quantities].map(([productId, quantity]) => ({ productId, quantity })));
  const session = await getSession();
  const verifiedUserId = session?.user?.id && session.user.emailIsVerified && session.user.email?.toLowerCase() === email ? session.user.id : null;

  // Return a previously committed order before checking stock; a retry must not reserve stock twice.
  try {
    const existing = await prisma.order.findUnique({ where: { checkoutKey: rawRequestKey }, include: { items: true } });
    if (existing) {
      const existingItems = existing.items.map((item) => ({ productId: item.productId, quantity: item.quantity }));
      if (existing.email !== email || itemSignature(existingItems) !== requestedSignature) return { error: "চেকআউটের তথ্য বদলে গেছে। পৃষ্ঠা রিফ্রেশ করে আবার চেষ্টা করুন।" };
      const emailSent = existing.confirmationEmailStatus === "SENT" || await sendOrderConfirmationEmail(existing);
      return { success: { ...successFromOrder(existing), emailSent } };
    }
  } catch (error) {
    logError("checkout.idempotency_lookup_failed", error);
    return { error: "অর্ডারের তথ্য যাচাই করা যায়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।" };
  }

  if (!await reserveEmailAttempt(email)) return { error: "এই ইমেইলে অল্প সময়ের মধ্যে কয়েকটি অনুরোধ হয়েছে। ১০ মিনিট পর আবার চেষ্টা করুন।" };

  try {
    const order = await prisma.$transaction(async (transaction) => {
      const products = await transaction.product.findMany({
        where: { id: { in: [...quantities.keys()] }, status: "ACTIVE", category: { status: "ACTIVE" }, brand: { status: "ACTIVE" } },
        include: { inventory: true, images: { orderBy: { sortOrder: "asc" } } },
      });
      if (products.length !== quantities.size) throw new CheckoutError("invalid-product");

      const orderItems: CheckoutOrderItem[] = products.map((product) => {
        const quantity = quantities.get(product.id)!;
        const unitPrice = product.salePrice !== null && product.salePrice < product.price ? product.salePrice : product.price;
        if (!Number.isSafeInteger(unitPrice) || unitPrice < 1 || unitPrice > 5_000_000) throw new CheckoutError("invalid-product");
        if (!product.inventory || product.inventory.quantity < quantity) throw new CheckoutError("stock");
        const image = product.images.find((candidate) => candidate.isPrimary) ?? product.images[0];
        return { productId: product.id, productSlug: product.slug, productName: product.name, productImage: image?.url ?? null, unitPrice, quantity };
      }).sort((a, b) => a.productId.localeCompare(b.productId));

      const subtotal = orderItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
      if (!Number.isSafeInteger(subtotal) || subtotal < 1 || subtotal > 5_000_000) throw new CheckoutError("invalid-product");
      const deliveryCharge = await getDeliveryCharge(transaction, district, area, subtotal);
      const total = subtotal + deliveryCharge;
      if (!Number.isSafeInteger(total) || total > 5_500_000) throw new CheckoutError("invalid-product");

      for (const item of orderItems) {
        const reserved = await transaction.inventory.updateMany({
          where: { productId: item.productId, quantity: { gte: item.quantity } },
          data: { quantity: { decrement: item.quantity } },
        });
        if (reserved.count !== 1) throw new CheckoutError("stock");
      }

      const orderNumber = `SUMU-${new Date().toISOString().slice(0, 10).replaceAll("-", "")}-${randomUUID().slice(0, 8).toUpperCase()}`;
      const created = await transaction.order.create({
        data: {
          checkoutKey: rawRequestKey,
          orderNumber,
          userId: verifiedUserId,
          email,
          name,
          phone,
          district,
          area,
          address,
          notes: notes || null,
          subtotal,
          deliveryCharge,
          total,
          status: "PLACED",
          items: { create: orderItems },
          statusHistory: { create: { toStatus: "PLACED", changedById: verifiedUserId, note: "Customer placed COD order" } },
        },
        include: { items: true },
      });
      if (verifiedUserId) {
        await transaction.auditLog.create({ data: { actorId: verifiedUserId, action: "ORDER_PLACED", entityType: "Order", entityId: created.id } });
      }
      return created;
    }, { maxWait: 5_000, timeout: 10_000, isolationLevel: "Serializable" });

    let emailSent = false;
    try { emailSent = await sendOrderConfirmationEmail(order); }
    catch (error) { logError("checkout.order_confirmation_notification_failed", error); }
    return { success: { ...successFromOrder(order), emailSent } };
  } catch (error) {
    if (error instanceof CheckoutError) {
      if (error.kind === "stock") return { error: "এক বা একাধিক পণ্যের পর্যাপ্ত স্টক নেই। কার্ট আপডেট করে আবার চেষ্টা করুন।" };
      if (error.kind === "delivery") return { error: "এই ঠিকানার ডেলিভারি চার্জ এখনো সেট করা হয়নি। অর্ডার নেওয়ার জন্য আমাদের সঙ্গে যোগাযোগ করুন।" };
      return { error: "কার্টের একটি পণ্য আর অর্ডার করা যাচ্ছে না। পৃষ্ঠা রিফ্রেশ করে আবার চেষ্টা করুন।" };
    }

    // A concurrent submission may have committed the same idempotency key.
    try {
      const existing = await prisma.order.findUnique({ where: { checkoutKey: rawRequestKey }, include: { items: true } });
      if (existing && existing.email === email && itemSignature(existing.items.map(({ productId, quantity }) => ({ productId, quantity }))) === requestedSignature) {
        const emailSent = existing.confirmationEmailStatus === "SENT" || await sendOrderConfirmationEmail(existing);
        return { success: { ...successFromOrder(existing), emailSent } };
      }
    } catch { /* Keep the customer-facing error generic. */ }
    logError("checkout.order_creation_failed", error);
    return { error: "অর্ডারটি সংরক্ষণ করা যায়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।" };
  }
}
