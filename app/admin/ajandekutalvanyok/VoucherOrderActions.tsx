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
  const [previewedInvoiceDate, setPreviewedInvoiceDate] = useState("");
  const [uploadState, uploadAction, uploading] = useActionState(uploadVoucherInvoice, initialUploadState);

  const act = (action: (id: string) => Promise<{ ok: boolean; message: string }>) => startTransition(async () => {
    const result = await action(id);
    setMessage(result.message);
  });
  const issueInvoice = () => startTransition(async () => {
    if (!invoiceDate || previewedInvoiceDate !== invoiceDate) {
      setMessage("A küldés előtt nyisd meg és ellenőrizd a személyre szabott PDF-előnézetet.");
      return;
    }
    const result = await issueVoucherInvoiceAndActivate(id, invoiceDate);
    setMessage(result.message);
  });
  const formatDate = (date: string) => new Intl.DateTimeFormat("hu-HU", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));

  return <div className="space-y-2">
    <a className="block w-full rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-center text-sm font-bold text-amber-950 hover:bg-amber-100" href={`/admin/ajandekutalvanyok/${id}/order-email-preview`} target="_blank" rel="noreferrer">Rendelési visszaigazolás előnézete · küldés nélkül</a>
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
          <input className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm" type="date" required value={invoiceDate} onChange={(event) => { setInvoiceDate(event.target.value); setPreviewedInvoiceDate(""); }} />
        </label>
        <p className="text-xs leading-5 text-slate-600">Előbb nyisd meg a személyre szabott PDF-előnézetet. Ez csak megjeleníti az utalványt, nem aktiválja és nem küldi el.</p>
        <a
          href={invoiceDate ? `/admin/ajandekutalvanyok/${id}/voucher-preview?invoiceIssuedAt=${encodeURIComponent(invoiceDate)}` : undefined}
          target="_blank"
          rel="noopener noreferrer"
          aria-disabled={!invoiceDate || pending}
          onClick={(event) => {
            if (!invoiceDate || pending) event.preventDefault();
            else setPreviewedInvoiceDate(invoiceDate);
          }}
          className={`block w-full rounded-lg border px-3 py-2 text-center text-sm font-bold ${invoiceDate && !pending ? "border-slate-300 bg-white text-slate-800 hover:bg-slate-50" : "pointer-events-none border-slate-200 bg-slate-100 text-slate-400"}`}
        >Utalvány PDF-előnézete</a>
        <a
          href={invoiceDate ? `/admin/ajandekutalvanyok/${id}/email-preview?invoiceIssuedAt=${encodeURIComponent(invoiceDate)}` : undefined}
          target="_blank"
          rel="noopener noreferrer"
          aria-disabled={!invoiceDate || pending}
          onClick={(event) => { if (!invoiceDate || pending) event.preventDefault(); }}
          className={`block w-full rounded-lg border px-3 py-2 text-center text-sm font-bold ${invoiceDate && !pending ? "border-amber-300 bg-amber-50 text-amber-950 hover:bg-amber-100" : "pointer-events-none border-slate-200 bg-slate-100 text-slate-400"}`}
        >Teljes e-mail előnézete · küldés nélkül</a>
        <button disabled={pending || !invoiceDate || previewedInvoiceDate !== invoiceDate} onClick={issueInvoice} className="w-full rounded-lg bg-emerald-600 px-3 py-2 text-sm font-bold text-white disabled:opacity-60">{pending ? "Aktiválás és küldés…" : previewedInvoiceDate === invoiceDate && invoiceDate ? "Ellenőriztem – aktiválás és elküldés" : "Előbb nézd meg az előnézetet"}</button>
      </div>}
    </div>}

    {paymentStatus === "paid" && invoiceIssuedAt && <div className="space-y-2">
      <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold leading-5 text-emerald-800">Számla kiállítva: {formatDate(invoiceIssuedAt)}{validUntil ? ` · Érvényes: ${formatDate(validUntil)}` : ""} · Utalvány aktív</p>
      {invoiceFilePath && <a className="inline-block text-xs font-bold text-slate-700 underline" href={`/admin/ajandekutalvanyok/${id}/invoice`} target="_blank" rel="noreferrer">Feltöltött számla megnyitása · {invoiceFileName || "PDF"}</a>}
      {invoiceFilePath && <a className="block w-full rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-center text-sm font-bold text-amber-950 hover:bg-amber-100" href={`/admin/ajandekutalvanyok/${id}/email-preview`} target="_blank" rel="noreferrer">Teljes e-mail előnézete · küldés nélkül</a>}
    </div>}

    {paymentStatus === "paid" && invoiceIssuedAt && invoiceFilePath && emailStatus !== "sent" && <button disabled={pending} onClick={() => act(resendVoucherEmail)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-800 disabled:opacity-60">{pending ? "Küldés…" : "Utalvány e-mail újraküldése"}</button>}
    {message && <p className="text-xs leading-5 text-slate-600" role="status">{message}</p>}
  </div>;
}
