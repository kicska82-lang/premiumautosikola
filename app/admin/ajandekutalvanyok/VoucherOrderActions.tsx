"use client";

import { useActionState, useState, useTransition } from "react";
import {
  issueVoucherInvoiceAndActivate,
  markVoucherPaymentReceived,
  resendVoucherEmail,
  uploadVoucherInvoice,
  type VoucherInvoiceUploadState,
} from "./actions";

const initialUploadState: VoucherInvoiceUploadState = {};

export default function VoucherOrderActions({
  id,
  paymentStatus,
  emailStatus,
  invoiceIssuedAt,
  invoiceFilePath,
  invoiceFileName,
  validUntil,
}: {
  id: string;
  paymentStatus: string;
  emailStatus: string;
  invoiceIssuedAt: string | null;
  invoiceFilePath: string | null;
  invoiceFileName: string | null;
  validUntil: string | null;
}) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [invoiceDate, setInvoiceDate] = useState("");
  const [uploadState, uploadAction, uploading] = useActionState(uploadVoucherInvoice, initialUploadState);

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

    {paymentStatus === "paid" && !invoiceIssuedAt && <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-3">
      <p className="text-xs leading-5 text-amber-950">Az utalvány csak a befizetés ellenőrzése és a kiállított számla PDF-feltöltése után aktiválható és küldhető ki.</p>
      {invoiceFilePath && <p className="text-xs font-semibold text-emerald-800">Számla feltöltve: <a className="underline" href={`/admin/ajandekutalvanyok/${id}/invoice`} target="_blank" rel="noreferrer">{invoiceFileName || "Számla PDF megnyitása"}</a></p>}
      <form action={uploadAction} className="space-y-2">
        <input type="hidden" name="order_id" value={id} />
        <label className="block text-xs font-bold text-slate-700">Számla PDF-fájlja (legfeljebb 3 MB)
          <input className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs" type="file" name="invoice_pdf" accept="application/pdf,.pdf" required />
        </label>
        <button disabled={uploading} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-800 disabled:opacity-60">{uploading ? "Feltöltés…" : invoiceFilePath ? "Számla PDF cseréje" : "Számla PDF feltöltése"}</button>
      </form>
      {uploadState.error && <p className="text-xs leading-5 text-rose-700" role="alert">{uploadState.error}</p>}
      {uploadState.success && <p className="text-xs leading-5 text-emerald-800" role="status">{uploadState.success}</p>}
      {invoiceFilePath && <div className="space-y-2 border-t border-amber-200 pt-3">
        <label className="block text-xs font-bold text-slate-700">Számla kiállításának napja
          <input className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm" type="date" required value={invoiceDate} onChange={(event) => setInvoiceDate(event.target.value)} />
        </label>
        <button disabled={pending || !invoiceDate} onClick={issueInvoice} className="w-full rounded-lg bg-emerald-600 px-3 py-2 text-sm font-bold text-white disabled:opacity-60">{pending ? "Aktiválás és küldés…" : "Utalvány aktiválása és elküldése"}</button>
      </div>}
    </div>}

    {paymentStatus === "paid" && invoiceIssuedAt && <div className="space-y-2">
      <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold leading-5 text-emerald-800">Számla kiállítva: {formatDate(invoiceIssuedAt)}{validUntil ? ` · Érvényes: ${formatDate(validUntil)}` : ""} · Utalvány aktív</p>
      {invoiceFilePath && <a className="inline-block text-xs font-bold text-slate-700 underline" href={`/admin/ajandekutalvanyok/${id}/invoice`} target="_blank" rel="noreferrer">Feltöltött számla megnyitása · {invoiceFileName || "PDF"}</a>}
    </div>}

    {paymentStatus === "paid" && invoiceIssuedAt && invoiceFilePath && emailStatus !== "sent" && <button disabled={pending} onClick={() => act(resendVoucherEmail)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-800 disabled:opacity-60">{pending ? "Küldés…" : "Utalvány e-mail újraküldése"}</button>}
    {message && <p className="text-xs leading-5 text-slate-600" role="status">{message}</p>}
  </div>;
}
