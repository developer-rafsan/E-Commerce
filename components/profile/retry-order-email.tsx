"use client";

import { useActionState } from "react";
import { LuMail, LuRefreshCw } from "react-icons/lu";
import { retryOrderConfirmationEmail, type RetryOrderEmailState } from "@/app/profile/actions";

const initialState: RetryOrderEmailState = {};

export function RetryOrderEmail({ orderId }: { orderId: string }) {
  const [state, action, pending] = useActionState(retryOrderConfirmationEmail, initialState);

  return (
    <form action={action} className="mt-3 border-t border-gray-100 pt-3">
      <input type="hidden" name="orderId" value={orderId} />
      <button type="submit" disabled={pending} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#167A3C] px-3 py-2 text-sm font-semibold text-[#167A3C] disabled:opacity-60">
        {pending ? <LuRefreshCw size={16} className="animate-spin" /> : <LuMail size={16} />}
        {pending ? "পাঠানো হচ্ছে…" : "অর্ডার ইমেইল আবার পাঠান"}
      </button>
      {state.message && <p role="status" className={`mt-2 text-sm ${state.sent ? "text-[#167A3C]" : "text-[#a90404]"}`}>{state.message}</p>}
    </form>
  );
}
