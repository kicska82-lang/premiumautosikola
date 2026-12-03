"use client";

import { useState, useTransition } from "react";
import { issueVoucherInvoiceAndActivate, markVoucherPaymentReceived, resendVoucherEmail } from "./actions";

export default function VoucherOrderActions({ id, paymentStatus, emailStatus, invoiceIssuedAt, validUntil }: { id: string; paymentStatus: string; emailStatus: string; invoiceIssuedAt: string | null; validUntil: string | null }) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [invoiceDate, setInvoiceDate] = useState("");
  const act = (action: (id: string) => Promise<{ ok: boolean; message: string }>) => startTransition(async () => {
    const result = await action(id);
    setMessage(result.message);
  });
  const issueInvoice = () => startTransition(async () => {
    const result = await issueVoucherInvoiceAndActivate(id, invoiceDate);
    setMessage(result.message);
  });
  const formatDate = (date: string) => new Intl.DateTimeFormat("hu-HU", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));

  return <div className="space-y-2">
    {paymentStatus === "pending" && <button disabled={pending} onClick={() => act(markVoucherPaymentReceived)} className="w-full rounded-lg bg-emerald-600 px-3 py-2 text-sm font-bold text-white disabled:opacity-60">{pending ? "Feldolgozás…" : "Befizetés megérkezett"}</button>}
    {paymentStatus === "paid" && !invoiceIssuedAt && <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-3"><p className="text-xs leading-5 text-amber-950">Állítsd ki a számlát a megnevezett személy nevére, majd add meg a számlán szereplő kiállítási napot.</p><label className="block text-xs font-bold text-slate-700">Számla kiállításának napja<input className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm" type="date" required value={invoiceDate} onChange={(event) => setInvoiceDate(event.target.value)} /></label><button disabled={pending || !invoiceDate} onClick={issueInvoice} className="w-full rounded-lg bg-emerald-600 px-3 py-2 text-sm font-bold text-white disabled:opacity-60">{pending ? "Aktiválás…" : "Számla rögzítése és utalvány aktiválása"}</button></div>}
    {paymentStatus === "paid" && invoiceIssuedAt && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold leading-5 text-emerald-800">Számla kiállítva: {formatDate(invoiceIssuedAt)}{validUntil ? ` · Érvényes: ${formatDate(validUntil)}` : ""} · Utalvány aktív</p>}
    {paymentStatus === "paid" && invoiceIssuedAt && emailStatus !== "sent" && <button disabled={pending} onClick={() => act(resendVoucherEmail)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-800 disabled:opacity-60">E-mail újraküldése</button>}
    {message && <p className="text-xs leading-5 text-slate-600" role="status">{message}</p>}
  </div>;
}
