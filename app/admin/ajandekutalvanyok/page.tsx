import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import VoucherOrderActions from "./VoucherOrderActions";
import VoucherMailTest from "./VoucherMailTest";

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
  invoice_issued_at: string | null;
  invoice_file_path: string | null;
  invoice_file_name: string | null;
  invoice_file_uploaded_at: string | null;
  valid_until: string | null;
};

const money = (value: number) => new Intl.NumberFormat("hu-HU").format(value) + " Ft";

export default async function GiftVoucherAdminPage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("gift_voucher_orders").select("*").order("created_at", { ascending: false }).limit(200);
  const orders = (data ?? []) as Order[];

  return <div className="mx-auto max-w-7xl">
    <p className="text-xs font-black uppercase tracking-[.18em] text-amber-700">Rendeléskezelés</p>
    <h1 className="mt-2 text-3xl font-black text-slate-950">Ajándékutalványok</h1>
    <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">A vásárlói és számlázási adatokat csak jogosult admin látja. A befizetés ellenőrzése után állítsd ki a számlát a megnevezett felhasználó nevére, töltsd fel a PDF-et, majd rögzítsd a kiállítás napját. Az utalvány számla nélkül nem aktiválható és nem küldhető ki.</p>
    <VoucherMailTest />
    <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950"><strong>Rögzített feltétel:</strong> az utalvány a számla kiállításának napjától számított 1 évig, egy összegben, a számlán megnevezett személy által használható fel; nem átruházható. Az utalvány megrendelése különül el a későbbi járművezetői képzési szerződéstől, amelyet a kedvezményezett beiratkozáskor köt meg. Az önkéntes visszaváltás kizárása nem érinti a kötelező jogszabályi fogyasztói jogokat; a vásárlási feltételek és az elektronikus elállási felület elérhetők a <Link href="/ajandekutalvany/feltetelek" className="font-bold underline">vásárlási feltételeknél</Link> és az <Link href="/ajandekutalvany/elallas" className="font-bold underline">elállási oldalon</Link>. <Link href="/ajandekutalvany" className="ml-1 font-bold underline">Vásárlói oldal megnyitása</Link></div>
    {error ? <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">Az ajándékutalvány-tábla nem érhető el. Alkalmazni kell a Supabase-migrációt: <code>202612030001_gift_vouchers.sql</code>.</div>
      : orders.length === 0 ? <p className="mt-6 rounded-2xl bg-white p-8 text-slate-600 shadow-sm">Még nincs ajándékutalvány-rendelés. A rendelések ezen az oldalon jelennek meg.</p>
        : <div className="mt-6 space-y-4">{orders.map((order) => <article key={order.id} className="grid gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:grid-cols-[minmax(0,1fr)_230px]">
          <div className="min-w-0"><div className="flex flex-wrap items-center gap-x-3 gap-y-1"><h2 className="text-lg font-black text-slate-950">{order.order_number}</h2><span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900">{money(order.amount_huf)}</span><time className="text-xs text-slate-500">{new Intl.DateTimeFormat("hu-HU", { dateStyle: "medium", timeStyle: "short" }).format(new Date(order.created_at))}</time></div>
            <p className="mt-3 text-sm text-slate-700"><strong>Vásárló:</strong> {order.purchaser_name} · <a className="text-blue-700 underline" href={`mailto:${order.purchaser_email}`}>{order.purchaser_email}</a></p>
            <p className="mt-1 text-sm text-slate-700"><strong>Számlázás:</strong> {order.billing_name}, {order.billing_postal_code} {order.billing_city}, {order.billing_address}{order.billing_tax_number ? ` · adószám: ${order.billing_tax_number}` : ""}</p>
            <p className="mt-1 text-sm text-slate-700"><strong>Utalvány felhasználója / számla címzettje:</strong> {order.recipient_name || order.billing_name}{order.gift_message ? ` · „${order.gift_message}”` : ""}</p>
            <p className="mt-2 text-xs text-slate-500">Utalványkód: {order.voucher_code} · Számla: {order.invoice_issued_at ? new Intl.DateTimeFormat("hu-HU", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${order.invoice_issued_at}T12:00:00Z`)) : "még nincs rögzítve"} · Lejárat: {order.valid_until ? new Intl.DateTimeFormat("hu-HU", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${order.valid_until}T12:00:00Z`)) : "számla kiállításától számított 1 év"} · E-mail: {order.email_status === "sent" ? "elküldve" : order.email_status === "failed" ? "küldési hiba" : "nincs elküldve"}</p>
            {order.payment_status === "paid" && order.voucher_status === "active" && <Link className="mt-2 inline-block text-sm font-bold text-amber-800 underline" href={`/ajandekutalvany/kartya/${order.voucher_code}`} target="_blank">Nyomtatható kártya megnyitása</Link>}
          </div>
          <VoucherOrderActions id={order.id} paymentStatus={order.payment_status} emailStatus={order.email_status} invoiceIssuedAt={order.invoice_issued_at} invoiceFilePath={order.invoice_file_path} invoiceFileName={order.invoice_file_name} validUntil={order.valid_until} />
        </article>)}</div>}
  </div>;
}
