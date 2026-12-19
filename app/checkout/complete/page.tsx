import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LuCircleCheck, LuPackageCheck } from "react-icons/lu";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/data/products";
import { sendOrderConfirmationEmail } from "@/lib/order-confirmation-email";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "অর্ডার নিশ্চিত | SUMU SHOP", robots: { index: false, follow: false } };

export default async function OrderCompletePage({ searchParams }: { searchParams: Promise<{ order?: string | string[] }> }) {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) redirect("/login");
  const { order: orderId } = await searchParams;
  if (typeof orderId !== "string" || orderId.length > 40) return <StatusMessage />;

  const email = session.user.email.trim().toLowerCase();
  const order = await prisma.order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!order || order.email !== email || (order.userId && order.userId !== session.user.id)) return <StatusMessage />;

  if (session.user.emailIsVerified && !order.userId && order.status === "AWAITING_EMAIL_VERIFICATION") {
    await prisma.$transaction([
      prisma.user.updateMany({ where: { id: session.user.id, name: null }, data: { name: order.name } }),
      prisma.order.updateMany({ where: { id: order.id, email, userId: null, status: "AWAITING_EMAIL_VERIFICATION" }, data: { userId: session.user.id, status: "PLACED" } }),
    ]);
  }

  const attachedOrder = await prisma.order.findFirst({ where: { id: order.id, userId: session.user.id }, include: { items: true } });
  if (!attachedOrder || attachedOrder.status === "AWAITING_EMAIL_VERIFICATION") return <StatusMessage />;
  if (attachedOrder.status === "PLACED") await sendOrderConfirmationEmail(attachedOrder);

  return (
    <main className="mx-auto min-h-[65vh] max-w-2xl px-4 py-12 sm:py-16">
      <section className="rounded-3xl border border-[#e3e8e2] bg-white p-7 text-center shadow-sm sm:p-10">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-[#e5efe9] text-[#167A3C]"><LuCircleCheck size={36} aria-hidden="true" /></span>
        <h1 className="mt-5 text-2xl font-extrabold text-[#167A3C]">আপনার অর্ডার নিশ্চিত হয়েছে</h1>
        <p className="mt-2 text-sm leading-6 text-gray-600">ইমেইল যাচাই সম্পন্ন। আপনার account তৈরি হয়েছে অথবা account-এ login হয়েছে। অর্ডারটি এখন প্রোফাইলে সংরক্ষিত।</p>
        <div className="mt-7 rounded-2xl bg-[#f6f8f5] p-5 text-left">
          <div className="flex items-center justify-between gap-3"><span className="font-bold">অর্ডার নম্বর</span><span className="font-mono text-sm">{attachedOrder.orderNumber ?? attachedOrder.id}</span></div>
          <div className="mt-3 flex items-center justify-between gap-3"><span className="font-bold">পেমেন্ট</span><span>Cash on Delivery</span></div>
          <div className="mt-3 flex items-center justify-between gap-3"><span className="font-bold">পণ্যের মূল্য</span><strong>{formatPrice(attachedOrder.subtotal)}</strong></div>
          <div className="mt-2 flex items-center justify-between gap-3"><span className="font-bold">ডেলিভারি চার্জ</span><strong>{formatPrice(attachedOrder.deliveryCharge)}</strong></div>
          <div className="mt-2 flex items-center justify-between gap-3 border-t border-gray-200 pt-3"><span className="font-bold">মোট</span><strong className="text-[#167A3C]">{formatPrice(attachedOrder.total || attachedOrder.subtotal + attachedOrder.deliveryCharge)}</strong></div>
          <ul className="mt-4 space-y-2 border-t border-gray-200 pt-4 text-sm text-gray-600">
            {attachedOrder.items.map((item) => <li key={item.id} className="flex justify-between gap-3"><span>{item.productName} × {item.quantity}</span><span>{formatPrice(item.unitPrice * item.quantity)}</span></li>)}
          </ul>
        </div>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/profile" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#167A3C] px-5 py-3 font-bold text-white"><LuPackageCheck size={19} /> অর্ডার দেখুন</Link>
          <Link href="/shop" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-gray-200 px-5 py-3 font-bold text-gray-700">কেনাকাটা চালিয়ে যান</Link>
        </div>
      </section>
    </main>
  );
}

function StatusMessage() {
  return <main className="mx-auto min-h-[60vh] max-w-xl px-4 py-16 text-center"><section className="rounded-3xl bg-white p-8"><h1 className="text-xl font-bold">অর্ডারটি পাওয়া যায়নি</h1><p className="mt-3 text-sm text-gray-600">ইমেইল যাচাই করে অর্ডারের লিংকটি আবার খুলুন, অথবা কাস্টমার সাপোর্টে যোগাযোগ করুন।</p><Link href="/profile" className="mt-5 inline-flex rounded-xl bg-[#167A3C] px-5 py-3 font-bold text-white">আমার প্রোফাইল</Link></section></main>;
}
