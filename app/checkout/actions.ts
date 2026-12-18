"use server";

import { getSession } from "@/auth";
import { prisma } from "@/lib/prisma";
import { products } from "@/data/products";
import { reserveEmailAttempt } from "@/lib/email-rate-limit";
import { sendOrderConfirmationEmail } from "@/lib/order-confirmation-email";

type CheckoutField = "name" | "email" | "phone" | "district" | "area" | "address";
export type CheckoutActionState = {
  error?: string;
  fieldErrors?: Partial<Record<CheckoutField, string>>;
  success?: { orderId: string; subtotal: number; items: { id: string; quantity: number }[]; accountOrder: boolean; emailSent: boolean };
};

type CheckoutFields = "name" | "email" | "phone" | "district" | "area" | "address" | "notes";

function readField(formData: FormData, name: CheckoutFields, maxLength: number) {
  const value = formData.get(name);
  if (typeof value !== "string") return "";
  return value.trim().replace(/\u0000/g, "").slice(0, maxLength);
}

export async function createCodOrder(_state: CheckoutActionState, formData: FormData): Promise<CheckoutActionState> {
  const name = readField(formData, "name", 100);
  const email = readField(formData, "email", 254).toLowerCase();
  const rawPhone = readField(formData, "phone", 24);
  const phone = rawPhone.replace(/[\s()-]/g, "");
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
  try {
    requestedItems = JSON.parse(rawItems);
  } catch {
    return { error: "কার্টের পণ্যগুলো যাচাই করা যায়নি। পৃষ্ঠা রিফ্রেশ করে আবার চেষ্টা করুন।" };
  }

  if (!Array.isArray(requestedItems) || requestedItems.length < 1 || requestedItems.length > 30) {
    return { error: "কার্ট খালি বা সঠিক নয়।" };
  }

  const quantities = new Map<string, number>();
  for (const item of requestedItems) {
    if (!item || typeof item !== "object" || !("id" in item) || !("quantity" in item)) return { error: "কার্টের পণ্যগুলো সঠিক নয়।" };
    const { id, quantity } = item as { id: unknown; quantity: unknown };
    if (typeof id !== "string" || !Number.isSafeInteger(quantity) || (quantity as number) < 1 || (quantity as number) > 99 || !products.some((product) => product.id === id) || quantities.has(id)) {
      return { error: "কার্টের পণ্যগুলো সঠিক নয়।" };
    }
    quantities.set(id, quantity as number);
  }

  const orderItems = products.filter((product) => quantities.has(product.id)).map((product) => ({
    productId: product.id,
    productSlug: product.slug,
    productName: product.name,
    unitPrice: product.price,
    quantity: quantities.get(product.id)!,
  }));
  const subtotal = orderItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  if (!Number.isSafeInteger(subtotal) || subtotal < 1 || subtotal > 5_000_000) return { error: "অর্ডারের মোট মূল্য যাচাই করা যায়নি।" };

  if (!await reserveEmailAttempt(email)) return { error: "এই ইমেইলে অল্প সময়ের মধ্যে কয়েকটি অনুরোধ হয়েছে। ১০ মিনিট পর আবার চেষ্টা করুন।" };

  await prisma.order.deleteMany({ where: { status: "AWAITING_EMAIL_VERIFICATION", createdAt: { lt: new Date(Date.now() - 24 * 60 * 60 * 1000) } } });

  const session = await getSession();
  const verifiedUser = session?.user?.id && session.user.emailIsVerified && session.user.email?.toLowerCase() === email ? session.user : null;
  const order = await prisma.order.create({
    data: {
      userId: verifiedUser?.id,
      email,
      name,
      phone,
      district,
      area,
      address,
      notes: notes || null,
      subtotal,
      status: "PLACED",
      items: { create: orderItems },
    },
    include: { items: true },
  });


  const emailSent = await sendOrderConfirmationEmail(order);

  return {
    success: {
      orderId: order.id,
      subtotal,
      items: orderItems.map(item => ({ id: item.productId, quantity: item.quantity })),
      accountOrder: Boolean(verifiedUser),
      emailSent,
    },
  };
}
