"use client";

import { useState, useTransition } from "react";
import { markVoucherPaymentReceived, resendVoucherEmail } from "./actions";

export default function VoucherOrderActions({ id, paymentStatus, emailStatus }: { id: string; paymentStatus: string; emailStatus: string }) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const act = (action: (id: string) => Promise<{ ok: boolean; message: string }>) => startTransition(async () => {
    const result = await action(id);
    setMessage(result.message);
  });

  return <div className="space-y-2">
    {paymentStatus === "pending" ? <button disabled={pending} onClick={() => act(markVoucherPaymentReceived)} className="w-full rounded-lg bg-emerald-600 px-3 py-2 text-sm font-bold text-white disabled:opacity-60">{pending ? "Feldolgozás…" : "Befizetés megérkezett"}</button> : <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-800">Fizetve · utalvány aktív</p>}
    {paymentStatus === "paid" && emailStatus !== "sent" && <button disabled={pending} onClick={() => act(resendVoucherEmail)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-800 disabled:opacity-60">E-mail újraküldése</button>}
    {message && <p className="text-xs leading-5 text-slate-600" role="status">{message}</p>}
  </div>;
}
