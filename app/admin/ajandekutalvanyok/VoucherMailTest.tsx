"use client";

import { useState, useTransition } from "react";
import { sendVoucherMailTest } from "./actions";

export default function VoucherMailTest() {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);

  const sendTest = () => startTransition(async () => {
    const result = await sendVoucherMailTest();
    setFailed(!result.ok);
    setMessage(result.message);
  });

  return <section className="mt-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
    <div>
      <h2 className="font-bold text-slate-950">E-mailküldés tesztje</h2>
      <p className="mt-1 text-sm leading-5 text-slate-600">Rendelés és adatbázis-módosítás nélkül küld egy technikai levelet az info@premiumautosiskola.hu címre.</p>
      {message && <p className={`mt-2 text-sm font-semibold ${failed ? "text-rose-700" : "text-emerald-700"}`} role="status">{message}</p>}
    </div>
    <button type="button" onClick={sendTest} disabled={pending} className="shrink-0 rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white transition hover:bg-slate-700 disabled:cursor-wait disabled:opacity-60">
      {pending ? "Tesztküldés…" : "Tesztlevél küldése"}
    </button>
  </section>;
}
