"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/auth";
import { prisma } from "@/lib/prisma";
import { sendOrderConfirmationEmail } from "@/lib/order-confirmation-email";
import { logError } from "@/lib/logger";

export type RetryOrderEmailState = { message?: string; sent?: boolean };
export type CustomerDetailsState = { error?: string; saved?: boolean };

export async function saveAddress(_state: CustomerDetailsState, formData: FormData): Promise<CustomerDetailsState> {
  const session = await getSession();
  const userId = session?.user?.id;
  if (!userId) return { error: "Your session expired. Sign in and try again." };

  const readField = (key: string, limit: number) => {
    const value = formData.get(key);
    return typeof value === "string" && value.length <= limit ? value.trim().replace(/\u0000/g, "") : "";
  };
  const rawId = formData.get("addressId");
  const addressId = typeof rawId === "string" && rawId.length <= 80 ? rawId : "";
  const name = readField("name", 100);
  const phone = readField("phone", 24).replace(/[\s()-]/g, "");
  const district = readField("district", 100);
  const area = readField("area", 100);
  const address = readField("address", 500);
  const label = readField("label", 40) || "Home";
  const requestedDefault = formData.get("isDefault") === "on";
  if (name.length < 2 || !/^\+?(?:88)?01[3-9]\d{8}$/.test(phone) || district.length < 2 || area.length < 2 || address.length < 8) {
    return { error: "Enter a valid name, Bangladesh mobile number, district, area, and full address." };
  }

  try {
    const saved = await prisma.$transaction(async (transaction) => {
      const existing = addressId
        ? await transaction.address.findFirst({ where: { id: addressId, userId }, select: { id: true, isDefault: true } })
        : null;
      if (addressId && !existing) return false;
      const hasDefault = await transaction.address.findFirst({ where: { userId, isDefault: true }, select: { id: true } });
      const isDefault = requestedDefault || existing?.isDefault === true || !hasDefault;
      if (isDefault) {
        await transaction.address.updateMany({ where: { userId, ...(addressId ? { id: { not: addressId } } : {}) }, data: { isDefault: false } });
      }
      const fields = { label, name, phone, district, area, address, isDefault };
      const record = existing
        ? await transaction.address.update({ where: { id: existing.id }, data: fields })
        : await transaction.address.create({ data: { userId, ...fields } });
      await transaction.user.update({
        where: { id: userId },
        data: isDefault ? { defaultAddressId: record.id, name, phone, district, area, address } : { name },
      });
      return true;
    });
    if (!saved) return { error: "Address not found. Refresh the page and try again." };
  } catch (error) {
    logError("profile.address.save_failed", error);
    return { error: "The address could not be saved. Please try again." };
  }

  revalidatePath("/profile");
  revalidatePath("/checkout");
  return { saved: true };
}

export async function setDefaultAddress(formData: FormData) {
  const session = await getSession();
  const userId = session?.user?.id;
  const rawId = formData.get("addressId");
  if (!userId || typeof rawId !== "string" || rawId.length > 80) return;
  try {
    await prisma.$transaction(async (transaction) => {
      const address = await transaction.address.findFirst({ where: { id: rawId, userId }, select: { id: true, name: true, phone: true, district: true, area: true, address: true } });
      if (!address) return;
      await transaction.address.updateMany({ where: { userId }, data: { isDefault: false } });
      await transaction.address.update({ where: { id: address.id }, data: { isDefault: true } });
      await transaction.user.update({ where: { id: userId }, data: { defaultAddressId: address.id, name: address.name, phone: address.phone, district: address.district, area: address.area, address: address.address } });
    });
    revalidatePath("/profile");
    revalidatePath("/checkout");
  } catch (error) {
    logError("profile.address.default_update_failed", error);
  }
}

export async function deleteAddress(formData: FormData) {
  const session = await getSession();
  const userId = session?.user?.id;
  const rawId = formData.get("addressId");
  if (!userId || typeof rawId !== "string" || rawId.length > 80) return;
  try {
    await prisma.$transaction(async (transaction) => {
      const address = await transaction.address.findFirst({ where: { id: rawId, userId }, select: { id: true, isDefault: true } });
      if (!address) return;
      await transaction.address.delete({ where: { id: address.id } });
      if (address.isDefault) {
        const replacement = await transaction.address.findFirst({ where: { userId }, orderBy: { createdAt: "asc" } });
        if (replacement) {
          await transaction.address.update({ where: { id: replacement.id }, data: { isDefault: true } });
          await transaction.user.update({ where: { id: userId }, data: { defaultAddressId: replacement.id, name: replacement.name, phone: replacement.phone, district: replacement.district, area: replacement.area, address: replacement.address } });
        } else {
          await transaction.user.update({ where: { id: userId }, data: { defaultAddressId: null, phone: null, district: null, area: null, address: null } });
        }
      }
    });
    revalidatePath("/profile");
    revalidatePath("/checkout");
  } catch (error) {
    logError("profile.address.delete_failed", error);
  }
}

export async function retryOrderConfirmationEmail(_state: RetryOrderEmailState, formData: FormData): Promise<RetryOrderEmailState> {
  const session = await getSession();
  const orderId = formData.get("orderId");
  const email = session?.user?.email?.trim().toLowerCase();
  if (!session?.user?.id || !email || typeof orderId !== "string" || orderId.length > 40) {
    return { message: "অর্ডার যাচাই করা যায়নি। আবার login করে চেষ্টা করুন।" };
  }

  const order = await prisma.order.findFirst({
    where: { id: orderId, userId: session.user.id, email, status: "PLACED" },
    include: { items: true },
  });
  if (!order) return { message: "এই অর্ডারের ইমেইল পাঠানোর অনুমতি পাওয়া যায়নি।" };
  if (order.confirmationEmailStatus === "SENT") return { message: "অর্ডার নিশ্চিতকরণ ইমেইল আগে পাঠানো হয়েছে।", sent: true };

  const sent = await sendOrderConfirmationEmail(order);
  return sent
    ? { message: "অর্ডার নিশ্চিতকরণ ইমেইল পাঠানো হয়েছে।", sent: true }
    : { message: "ইমেইল পাঠানো যায়নি। ইমেইল sender domain যাচাই করে আবার চেষ্টা করুন।" };
}
