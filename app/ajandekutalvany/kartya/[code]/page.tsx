import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import PrintButton from "./PrintButton";

export const metadata: Metadata = { title: "Ajándékutalvány · Prémium Autósiskola", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function VoucherCardPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  if (!/^PA-[A-F0-9]{20}$/.test(code)) notFound();
  let order;
  try {
    const admin = createAdminClient();
    const { data } = await admin.from("gift_voucher_orders")
      .select("voucher_code,amount_huf,recipient_name,gift_message,voucher_status,payment_status")
      .eq("voucher_code", code).maybeSingle();
    order = data;
  } catch { notFound(); }
  if (!order || order.payment_status !== "paid" || order.voucher_status === "inactive") notFound();
  const amount = new Intl.NumberFormat("hu-HU").format(order.amount_huf);
  return <main className="min-h-screen bg-slate-100 px-4 py-10 text-slate-900 print:bg-white print:p-0">
    <div className="mx-auto mb-5 flex max-w-3xl justify-end print:hidden"><PrintButton /></div>
    <article className="relative mx-auto max-w-3xl overflow-hidden rounded-[28px] border border-amber-300 bg-[#111c34] p-8 text-white shadow-2xl sm:p-12 print:rounded-none print:shadow-none">
      <div aria-hidden="true" className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-amber-400/10 blur-3xl" />
      <div className="relative">
        <p className="text-xs font-black uppercase tracking-[.25em] text-amber-300">Prémium Autósiskola · Nyíregyháza</p>
        <div className="mt-8 border-y border-dashed border-white/20 py-8">
          <p className="text-sm font-bold uppercase tracking-[.2em] text-slate-300">Ajándékutalvány</p>
          <h1 className="mt-3 text-4xl font-black sm:text-5xl">Egy új útra</h1>
          {order.recipient_name && <p className="mt-5 text-lg text-slate-200">Szeretettel <strong>{order.recipient_name}</strong> részére</p>}
          {order.gift_message && <p className="mt-4 max-w-xl whitespace-pre-wrap text-slate-300">{order.gift_message}</p>}
        </div>
        <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
          <div><p className="text-xs font-bold uppercase tracking-[.2em] text-slate-400">Érték</p><p className="mt-2 text-4xl font-black text-amber-300">{amount} Ft</p></div>
          <div className="text-right"><p className="text-xs font-bold uppercase tracking-[.2em] text-slate-400">Egyedi azonosító</p><p className="mt-2 font-mono text-lg font-bold tracking-wider">{order.voucher_code}</p></div>
        </div>
        <p className="mt-8 border-t border-white/10 pt-5 text-sm leading-6 text-slate-300">Elméleti és gyakorlati képzés díjára használható fel. A felhasználás részletes feltételeiről és az aktuális egyenlegről érdeklődj az autósiskolánál.</p>
        <div className="mt-8 flex items-end justify-between gap-4"><div><p className="font-bold">Prémium Autósiskola</p><p className="mt-1 text-xs text-slate-400">info@premiumautosiskola.hu · +36 20 313 7137</p></div><div className="flex h-12 items-end gap-[3px] opacity-90" aria-label="Azonosítót jelölő díszítő vonalkód" aria-hidden="true">{[2,1,3,1,1,4,2,1,3,2,1,2,4,1,1,3,2,1,4,1,2,3,1,1,3,2,4,1].map((w,i)=><i key={i} style={{width:w}} className="h-12 bg-amber-200" />)}</div></div>
      </div>
    </article>
    <p className="mx-auto mt-4 max-w-3xl text-center text-xs text-slate-500 print:hidden">Az utalványkódot kezeld bizalmasan. Ez a kártya aktív, kifizetett utalványhoz tartozik.</p>
  </main>;
}
