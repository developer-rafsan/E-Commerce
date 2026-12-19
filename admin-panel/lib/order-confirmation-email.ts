import { Resend } from "resend";
import { formatPrice } from "@/lib/products";
import { prisma } from "@/lib/prisma";
import { shopConfig } from "@/lib/site-config";
import { logError, logInfo } from "@/lib/logger";

type ConfirmableOrder = {
  id: string;
  email: string;
  name: string;
  phone: string;
  district: string;
  area: string;
  address: string;
  orderNumber?: string | null;
  subtotal: number;
  deliveryCharge?: number;
  total?: number;
  items: Array<{ productName: string; unitPrice: number; quantity: number }>;
};

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]!);
}

function makeEmail(order: ConfirmableOrder) {
  const orderNumber = order.orderNumber || order.id;
  const deliveryCharge = order.deliveryCharge ?? 0;
  const total = order.total || order.subtotal + deliveryCharge;
  const supportLine = shopConfig.phoneDisplay
    ? `অর্ডার সম্পর্কে ${shopConfig.phoneDisplay} নম্বরে যোগাযোগ করুন।`
    : "অর্ডার সম্পর্কে SUMU SHOP support-এ যোগাযোগ করুন।";
  const orderRows = order.items.map((item) => `
    <tr>
      <td style="padding:12px 8px;border-bottom:1px solid #e7ece8;color:#24332a">${escapeHtml(item.productName)} × ${item.quantity}</td>
      <td style="padding:12px 8px;border-bottom:1px solid #e7ece8;text-align:right;color:#24332a">${formatPrice(item.unitPrice * item.quantity)}</td>
    </tr>`).join("");
  const address = [order.address, order.area, order.district].map(escapeHtml).join(", ");
  const subject = `অর্ডার নিশ্চিত হয়েছে · ${orderNumber}`;
  const html = `<!doctype html>
<html lang="bn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;background:#f4f7f4;font-family:Arial,'Noto Sans Bengali',sans-serif;color:#1f2937">
  <div style="max-width:620px;margin:28px auto;padding:0 14px">
    <div style="overflow:hidden;border:1px solid #e1e8e2;border-radius:18px;background:#fff">
      <div style="padding:26px 30px;background:#167a3c;color:#fff">
        <div style="font-size:20px;font-weight:700;letter-spacing:.3px">SUMU SHOP</div>
        <h1 style="margin:18px 0 6px;font-size:24px">আপনার অর্ডার নিশ্চিত হয়েছে</h1>
        <p style="margin:0;color:#e5f3e9;font-size:14px">ধন্যবাদ, ${escapeHtml(order.name)}। আপনার পণ্য Cash on Delivery-তে পাঠানো হবে।</p>
      </div>
      <div style="padding:24px 30px">
        <div style="padding:14px 16px;border-radius:10px;background:#f3f7f4">
          <div style="font-size:13px;color:#66756a">অর্ডার নম্বর</div>
          <div style="margin-top:5px;font-weight:700;word-break:break-all">${escapeHtml(orderNumber)}</div>
        </div>
        <h2 style="margin:24px 0 8px;font-size:17px">আপনার পণ্যের তালিকা</h2>
        <table role="presentation" style="width:100%;border-collapse:collapse;font-size:14px"><tbody>${orderRows}</tbody>
          <tfoot><tr><td style="padding:8px 8px 4px;color:#536157">ডেলিভারি চার্জ</td><td style="padding:8px 8px 4px;text-align:right;color:#536157">${formatPrice(deliveryCharge)}</td></tr><tr><td style="padding:12px 8px 4px;font-weight:700">সর্বমোট · Cash on Delivery</td><td style="padding:12px 8px 4px;text-align:right;font-weight:700;color:#167a3c">${formatPrice(total)}</td></tr></tfoot>
        </table>
        <h2 style="margin:24px 0 8px;font-size:17px">ডেলিভারির ঠিকানা</h2>
        <p style="margin:0;line-height:1.8;color:#536157">${address}<br>মোবাইল: ${escapeHtml(order.phone)}</p>
        <p style="margin:24px 0 0;padding-top:16px;border-top:1px solid #e7ece8;color:#6b7280;font-size:13px;line-height:1.7">ডেলিভারির সময় পণ্যের মূল্য পরিশোধ করবেন। ${escapeHtml(supportLine)}</p>
      </div>
    </div>
    <p style="margin:16px 0;text-align:center;color:#7b857e;font-size:12px">© ${new Date().getFullYear()} SUMU SHOP</p>
  </div>
</body></html>`;
  const text = [
    "আপনার অর্ডার নিশ্চিত হয়েছে — SUMU SHOP",
    `অর্ডার নম্বর: ${orderNumber}`,
    `নাম: ${order.name}`,
    "পণ্যের তালিকা:",
    ...order.items.map((item) => `- ${item.productName} × ${item.quantity}: ${formatPrice(item.unitPrice * item.quantity)}`),
    `ডেলিভারি চার্জ: ${formatPrice(deliveryCharge)}`,
    `সর্বমোট: ${formatPrice(total)} (Cash on Delivery)`,
    `ডেলিভারির ঠিকানা: ${order.address}, ${order.area}, ${order.district}`,
    `মোবাইল: ${order.phone}`,
    `ডেলিভারির সময় পণ্যের মূল্য পরিশোধ করবেন। ${supportLine}`,
  ].join("\n");
  return { subject, html, text };
}

export async function sendOrderConfirmationEmail(order: ConfirmableOrder): Promise<boolean> {
  const apiKey = process.env.ADMIN_RESEND_API_KEY || process.env.RESEND_API_KEY || process.env.ADMIN_AUTH_RESEND_KEY || process.env.AUTH_RESEND_KEY;
  const from = process.env.ADMIN_RESEND_FROM || process.env.RESEND_FROM || process.env.ADMIN_AUTH_RESEND_FROM || process.env.AUTH_RESEND_FROM;
  if (!apiKey || !from) {
    logInfo("email.order_confirmation.not_configured", { hasApiKey: Boolean(apiKey), hasFrom: Boolean(from) });
    return false;
  }

  const now = new Date();
  const staleAttempt = new Date(now.getTime() - 5 * 60 * 1000);
  const claim = await prisma.order.updateMany({
    where: {
      id: order.id,
      status: "PLACED",
      OR: [
        { confirmationEmailStatus: { in: ["PENDING", "FAILED"] } },
        { confirmationEmailStatus: "SENDING", confirmationEmailAttemptedAt: { lt: staleAttempt } },
      ],
    },
    data: { confirmationEmailStatus: "SENDING", confirmationEmailAttemptedAt: now },
  });
  if (!claim.count) {
    const existing = await prisma.order.findUnique({ where: { id: order.id }, select: { confirmationEmailStatus: true } });
    return existing?.confirmationEmailStatus === "SENT";
  }

  const deliveryRecord = await prisma.emailDelivery.create({
    data: { orderId: order.id, kind: "ORDER_CONFIRMATION", provider: "RESEND", status: "SENDING", attemptCount: 1 },
  }).catch((error: unknown) => {
    logError("email.delivery_record.create_failed", error);
    return null;
  });

  try {
    const resend = new Resend(apiKey);
    const email = makeEmail(order);
    const { data, error } = await resend.emails.send({
      from,
      to: [order.email],
      subject: email.subject,
      html: email.html,
      text: email.text,
    }, { idempotencyKey: `order-confirmation/${order.id}` });
    if (error) {
      logError("email.order_confirmation.provider_rejected", undefined, { providerCode: error.name, statusCode: error.statusCode ?? null });
      if (deliveryRecord) await prisma.emailDelivery.update({ where: { id: deliveryRecord.id }, data: { status: "FAILED", providerCode: error.name } }).catch(() => undefined);
      throw new Error("Resend rejected order confirmation email");
    }
    await prisma.order.updateMany({
      where: { id: order.id, confirmationEmailStatus: "SENDING" },
      data: { confirmationEmailStatus: "SENT", confirmationEmailSentAt: new Date() },
    });
    if (deliveryRecord) await prisma.emailDelivery.update({ where: { id: deliveryRecord.id }, data: { status: "SENT", providerCode: data?.id ?? null, sentAt: new Date() } }).catch(() => {
      logError("email.delivery_record.update_failed");
    });
    return true;
  } catch (error) {
    logError("email.order_confirmation.send_failed", error, { orderId: order.id });
    try {
      await prisma.order.updateMany({
        where: { id: order.id, confirmationEmailStatus: "SENDING" },
        data: { confirmationEmailStatus: "FAILED" },
      });
    } catch {
      logError("email.order_confirmation.status_update_failed");
    }
    if (deliveryRecord) await prisma.emailDelivery.update({ where: { id: deliveryRecord.id }, data: { status: "FAILED" } }).catch(() => undefined);
    return false;
  }
}

export async function sendOrderStatusEmail(order: { id: string; orderNumber: string | null; email: string; name: string; status: string; total: number }): Promise<boolean> {
  const apiKey = process.env.ADMIN_RESEND_API_KEY || process.env.RESEND_API_KEY || process.env.ADMIN_AUTH_RESEND_KEY || process.env.AUTH_RESEND_KEY;
  const from = process.env.ADMIN_RESEND_FROM || process.env.RESEND_FROM || process.env.ADMIN_AUTH_RESEND_FROM || process.env.AUTH_RESEND_FROM;
  const statusLabels: Record<string, string> = {
    CONFIRMED: "অর্ডার নিশ্চিত হয়েছে",
    PROCESSING: "অর্ডার প্রস্তুত হচ্ছে",
    SHIPPED: "অর্ডার পাঠানো হয়েছে",
    DELIVERED: "অর্ডার ডেলিভারি হয়েছে",
    CANCELLED: "অর্ডার বাতিল হয়েছে",
    RETURNED: "পণ্য ফেরত নেওয়া হয়েছে",
  };
  const label = statusLabels[order.status];
  if (!apiKey || !from || !label) return false;
  const orderNumber = order.orderNumber || order.id;
  let deliveryRecord: { id: string } | null = null;
  try {
    deliveryRecord = await prisma.emailDelivery.create({
      data: { orderId: order.id, kind: `ORDER_${order.status}`, provider: "RESEND", status: "SENDING", attemptCount: 1 },
      select: { id: true },
    });
    const message = `<h1>${label}</h1><p>প্রিয় ${escapeHtml(order.name)},</p><p>আপনার অর্ডার <strong>${escapeHtml(orderNumber)}</strong>-এর অবস্থা পরিবর্তন হয়েছে।</p><p>অর্ডারের মোট: ${formatPrice(order.total)} (Cash on Delivery)</p><p>ধন্যবাদ,<br>SUMU SHOP</p>`;
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({ from, to: [order.email], subject: `${label} · ${orderNumber}`, html: message, text: `${label}\nঅর্ডার: ${orderNumber}\nমোট: ${formatPrice(order.total)} (Cash on Delivery)` }, { idempotencyKey: `order-status/${order.id}/${order.status}` });
    if (error) {
      logError("email.order_status.provider_rejected", undefined, { providerCode: error.name, statusCode: error.statusCode ?? null });
      await prisma.emailDelivery.update({ where: { id: deliveryRecord.id }, data: { status: "FAILED", providerCode: error.name } });
      return false;
    }
    await prisma.emailDelivery.update({ where: { id: deliveryRecord.id }, data: { status: "SENT", providerCode: data?.id ?? null, sentAt: new Date() } });
    return true;
  } catch (error) {
    if (deliveryRecord) await prisma.emailDelivery.update({ where: { id: deliveryRecord.id }, data: { status: "FAILED" } }).catch(() => undefined);
    logError("email.order_status.send_failed", error, { orderId: order.id, status: order.status });
    return false;
  }
}
