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
    <div className="mx-auto mb-5 max-w-3xl print:hidden">
      <div className="mb-4 flex items-center justify-between gap-4">
        <Link href="/ajandekutalvany" className="text-sm font-bold text-slate-700 underline decoration-amber-500 underline-offset-4">← Vissza az ajándékutalványhoz</Link>
        <PrintButton />
      </div>
      <div className="rounded-2xl border border-amber-200 bg-white px-5 py-4 shadow-sm">
        <p className="text-xs font-black uppercase tracking-[.18em] text-amber-700">Nyomtatható minta</p>
        <h1 className="mt-1 text-xl font-black text-slate-950">Így néz ki a kész ajándékutalvány</h1>
        <p className="mt-1 text-sm leading-6 text-slate-600">A név, az összeg, az azonosító és a dátumok kizárólag bemutató adatok. Ez a kártya nem valódi, nem fizetett és nem váltható be.</p>
      </div>
    </div>
    <VoucherCardView
      recipientName="Minta Anna"
      amountHuf={50000}
      voucherCode="PA-MINTA-2026-001"
      invoiceIssuedAt="2026-12-04"
      validUntil="2027-12-04"
      giftMessage="Sok biztonságos kilométert és sikeres vizsgát kívánunk!"
      sample
    />
    <p className="mx-auto mt-4 max-w-3xl text-center text-xs text-slate-500 print:hidden">Mintaadatok: 50 000 Ft · kiállítás: 2026. december 4. · lejárat: 2027. december 4. A mintaazonosító nem szerepel az utalványok nyilvántartásában.</p>
  </main>;
}
