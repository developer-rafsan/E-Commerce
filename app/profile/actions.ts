"use server";

import { getSession } from "@/auth";
import { prisma } from "@/lib/prisma";
import { sendOrderConfirmationEmail } from "@/lib/order-confirmation-email";

export type RetryOrderEmailState = { message?: string; sent?: boolean };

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
