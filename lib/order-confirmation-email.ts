import { Resend } from "resend";
import { formatPrice } from "@/data/products";
import { prisma } from "@/lib/prisma";

type ConfirmableOrder = {
  id: string;
  email: string;
  name: string;
  phone: string;
  district: string;
  area: string;
  address: string;
  subtotal: number;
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
  const orderRows = order.items.map((item) => `
    <tr>
      <td style="padding:12px 8px;border-bottom:1px solid #e7ece8;color:#24332a">${escapeHtml(item.productName)} × ${item.quantity}</td>
      <td style="padding:12px 8px;border-bottom:1px solid #e7ece8;text-align:right;color:#24332a">${formatPrice(item.unitPrice * item.quantity)}</td>
    </tr>`).join("");
  const address = [order.address, order.area, order.district].map(escapeHtml).join(", ");
  const subject = `অর্ডার নিশ্চিত হয়েছে · ${order.id}`;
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
          <div style="margin-top:5px;font-weight:700;word-break:break-all">${escapeHtml(order.id)}</div>
        </div>
        <h2 style="margin:24px 0 8px;font-size:17px">আপনার পণ্যের তালিকা</h2>
        <table role="presentation" style="width:100%;border-collapse:collapse;font-size:14px"><tbody>${orderRows}</tbody>
          <tfoot><tr><td style="padding:16px 8px 4px;font-weight:700">সর্বমোট · Cash on Delivery</td><td style="padding:16px 8px 4px;text-align:right;font-weight:700;color:#167a3c">${formatPrice(order.subtotal)}</td></tr></tfoot>
        </table>
        <h2 style="margin:24px 0 8px;font-size:17px">ডেলিভারির ঠিকানা</h2>
        <p style="margin:0;line-height:1.8;color:#536157">${address}<br>মোবাইল: ${escapeHtml(order.phone)}</p>
        <p style="margin:24px 0 0;padding-top:16px;border-top:1px solid #e7ece8;color:#6b7280;font-size:13px;line-height:1.7">ডেলিভারির সময় পণ্যের মূল্য পরিশোধ করবেন। অর্ডার সম্পর্কে জানতে +880 1762-291834 নম্বরে যোগাযোগ করুন।</p>
      </div>
    </div>
    <p style="margin:16px 0;text-align:center;color:#7b857e;font-size:12px">© ${new Date().getFullYear()} SUMU SHOP</p>
  </div>
</body></html>`;
  const text = [
    "আপনার অর্ডার নিশ্চিত হয়েছে — SUMU SHOP",
    `অর্ডার নম্বর: ${order.id}`,
    `নাম: ${order.name}`,
    "পণ্যের তালিকা:",
    ...order.items.map((item) => `- ${item.productName} × ${item.quantity}: ${formatPrice(item.unitPrice * item.quantity)}`),
    `সর্বমোট: ${formatPrice(order.subtotal)} (Cash on Delivery)`,
    `ডেলিভারির ঠিকানা: ${order.address}, ${order.area}, ${order.district}`,
    `মোবাইল: ${order.phone}`,
    "ডেলিভারির সময় পণ্যের মূল্য পরিশোধ করবেন। সহায়তা: +880 1762-291834",
  ].join("\n");
  return { subject, html, text };
}

export async function sendOrderConfirmationEmail(order: ConfirmableOrder): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY || process.env.AUTH_RESEND_KEY;
  const from = process.env.RESEND_FROM || process.env.AUTH_RESEND_FROM;
  if (!apiKey || !from) {
    console.error("Order confirmation email is not configured.", { hasApiKey: Boolean(apiKey), hasFrom: Boolean(from) });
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

  try {
    const resend = new Resend(apiKey);
    const email = makeEmail(order);
    const { error } = await resend.emails.send({
      from,
      to: [order.email],
      subject: email.subject,
      html: email.html,
      text: email.text,
    }, { idempotencyKey: `order-confirmation/${order.id}` });
    if (error) {
      console.error("Resend rejected order confirmation email.", { code: error.name, statusCode: error.statusCode });
      throw new Error("Resend rejected order confirmation email");
    }
    await prisma.order.updateMany({
      where: { id: order.id, confirmationEmailStatus: "SENDING" },
      data: { confirmationEmailStatus: "SENT", confirmationEmailSentAt: new Date() },
    });
    return true;
  } catch {
    try {
      await prisma.order.updateMany({
        where: { id: order.id, confirmationEmailStatus: "SENDING" },
        data: { confirmationEmailStatus: "FAILED" },
      });
    } catch {
      console.error("Could not update order confirmation email status.");
    }
    return false;
  }
}
