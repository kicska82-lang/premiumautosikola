import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { budapestToday, giftVoucherValidUntil } from "@/lib/gift-vouchers";
import VoucherCardView from "../../VoucherCardView";
import PrintButton from "../../PrintButton";

export const metadata: Metadata = { title: "Ajándékutalvány · Prémium Autósiskola", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function VoucherCardPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  if (!/^PA-[A-F0-9]{20}$/.test(code)) notFound();
  let order;
  try {
    const admin = createAdminClient();
    const { data } = await admin.from("gift_voucher_orders")
      .select("voucher_code,amount_huf,purchaser_name,billing_name,recipient_name,gift_message,voucher_status,payment_status,invoice_issued_at,valid_until,paid_at,created_at")
      .eq("voucher_code", code).maybeSingle();
    order = data;
  } catch { notFound(); }
  if (!order || order.payment_status !== "paid" || order.voucher_status === "inactive") notFound();
  const recipientName = order.recipient_name || order.billing_name || order.purchaser_name;
  const invoiceIssuedAt = order.invoice_issued_at as string | null;
  const validUntil = order.valid_until ?? giftVoucherValidUntil(invoiceIssuedAt ?? order.paid_at ?? order.created_at);
  const expired = validUntil < budapestToday() || order.voucher_status === "expired";

  return <main className="min-h-screen bg-slate-100 px-4 py-10 text-slate-900 print:bg-white print:p-0">
    <div className="mx-auto mb-5 flex max-w-3xl justify-end print:hidden"><PrintButton /></div>
    <VoucherCardView recipientName={recipientName} amountHuf={order.amount_huf} voucherCode={order.voucher_code} validUntil={validUntil} invoiceIssuedAt={invoiceIssuedAt} giftMessage={order.gift_message} expired={expired} />
    <p className="mx-auto mt-4 max-w-3xl text-center text-xs text-slate-500 print:hidden">Az utalványkódot kezeld bizalmasan. Ez a kártya aktív, kifizetett utalványhoz tartozik.</p>
  </main>;
}
