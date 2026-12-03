import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import VoucherOrderActions from "./VoucherOrderActions";

export const metadata: Metadata = { title: "Ajándékutalványok · Admin" };
export const dynamic = "force-dynamic";

type Order = {
  id: string;
  order_number: string;
  voucher_code: string;
  amount_huf: number;
  purchaser_name: string;
  purchaser_email: string;
  billing_name: string;
  billing_postal_code: string;
  billing_city: string;
  billing_address: string;
  billing_tax_number: string | null;
  recipient_name: string | null;
  gift_message: string | null;
  payment_status: string;
  voucher_status: string;
  email_status: string;
  created_at: string;
};

const money = (value: number) => new Intl.NumberFormat("hu-HU").format(value) + " Ft";

export default async function GiftVoucherAdminPage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("gift_voucher_orders").select("*").order("created_at", { ascending: false }).limit(200);
  const orders = (data ?? []) as Order[];

  return <div className="mx-auto max-w-7xl">
    <p className="text-xs font-black uppercase tracking-[.18em] text-amber-700">Rendeléskezelés</p>
    <h1 className="mt-2 text-3xl font-black text-slate-950">Ajándékutalványok</h1>
    <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">A vásárlói és számlázási adatokat csak jogosult admin látja. A befizetés ellenőrzése után aktiváld az utalványt; ha a küldő e-mail nincs konfigurálva, az aktivált kártya linkjét kézzel is továbbíthatod.</p>
    <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950"><strong>Indítás előtti ellenőrzőlista:</strong> könyvelői áfa-besorolás, végleges érvényességi/beváltási szabályok, e-mailküldő hitelesítése és számlázási folyamat. <Link href="/ajandekutalvany" className="font-bold underline">Vásárlói oldal megnyitása</Link></div>
    {error ? <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">Az ajándékutalvány-tábla nem érhető el. Alkalmazni kell a Supabase-migrációt: <code>202612030001_gift_vouchers.sql</code>.</div>
      : orders.length === 0 ? <p className="mt-6 rounded-2xl bg-white p-8 text-slate-600 shadow-sm">Még nincs ajándékutalvány-rendelés. A rendelések ezen az oldalon jelennek meg.</p>
        : <div className="mt-6 space-y-4">{orders.map((order) => <article key={order.id} className="grid gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:grid-cols-[minmax(0,1fr)_230px]">
          <div className="min-w-0"><div className="flex flex-wrap items-center gap-x-3 gap-y-1"><h2 className="text-lg font-black text-slate-950">{order.order_number}</h2><span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900">{money(order.amount_huf)}</span><time className="text-xs text-slate-500">{new Intl.DateTimeFormat("hu-HU", { dateStyle: "medium", timeStyle: "short" }).format(new Date(order.created_at))}</time></div>
            <p className="mt-3 text-sm text-slate-700"><strong>Vásárló:</strong> {order.purchaser_name} · <a className="text-blue-700 underline" href={`mailto:${order.purchaser_email}`}>{order.purchaser_email}</a></p>
            <p className="mt-1 text-sm text-slate-700"><strong>Számlázás:</strong> {order.billing_name}, {order.billing_postal_code} {order.billing_city}, {order.billing_address}{order.billing_tax_number ? ` · adószám: ${order.billing_tax_number}` : ""}</p>
            <p className="mt-1 text-sm text-slate-700"><strong>Megajándékozott:</strong> {order.recipient_name || "nincs megadva"}{order.gift_message ? ` · „${order.gift_message}”` : ""}</p>
            <p className="mt-2 text-xs text-slate-500">Utalványkód: {order.voucher_code} · E-mail: {order.email_status === "sent" ? "elküldve" : order.email_status === "failed" ? "küldési hiba" : "nincs elküldve"}</p>
            {order.payment_status === "paid" && <Link className="mt-2 inline-block text-sm font-bold text-amber-800 underline" href={`/ajandekutalvany/kartya/${order.voucher_code}`} target="_blank">Nyomtatható kártya megnyitása</Link>}
          </div>
          <VoucherOrderActions id={order.id} paymentStatus={order.payment_status} emailStatus={order.email_status} />
        </article>)}</div>}
  </div>;
}
