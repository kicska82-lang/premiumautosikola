import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "../PrintButton";
import VoucherCardView from "../VoucherCardView";

export const metadata: Metadata = {
  title: "Ajándékkártya minta · Prémium Autósiskola",
  robots: { index: false, follow: false },
};

export default function VoucherCardSamplePage() {
  return <main className="min-h-screen bg-slate-100 px-4 py-8 text-slate-900 print:bg-white print:p-0">
    <div className="mx-auto mb-5 flex max-w-3xl items-center justify-between gap-4 print:hidden">
      <Link href="/ajandekutalvany" className="text-sm font-bold text-slate-700 underline decoration-amber-500 underline-offset-4">← Vissza az ajándékutalványhoz</Link>
      <PrintButton />
    </div>
    <VoucherCardView
      recipientName="Kedves Megajándékozott"
      amountHuf={50000}
      voucherCode="PA-MINTA-NEM-VALTHATO"
      invoiceIssuedAt="2026-12-03"
      validUntil="2027-12-03"
      giftMessage="Sok sikert és örömteli kilométereket kívánunk!"
      sample
    />
    <p className="mx-auto mt-4 max-w-3xl text-center text-xs text-slate-500 print:hidden">Ez csak látványterv, a minta kód nem létezik és nem váltható be.</p>
  </main>;
}
