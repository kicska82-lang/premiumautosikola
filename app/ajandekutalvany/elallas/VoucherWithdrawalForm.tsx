"use client";

import { useActionState, useRef, useState } from "react";
import { submitVoucherWithdrawal, type VoucherWithdrawalState } from "../actions";

const initialState: VoucherWithdrawalState = {};
const input = "mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-100";
const label = "block text-sm font-bold text-slate-800";

export default function VoucherWithdrawalForm() {
  const [state, formAction, pending] = useActionState(submitVoucherWithdrawal, initialState);
  const [review, setReview] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [orderNumber, setOrderNumber] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  if (state.success) {
    return <section className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm" aria-live="polite">
      <div className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-100 text-xl font-black text-emerald-800">✓</div>
      <h2 className="mt-4 text-xl font-black text-slate-950">A nyilatkozat beérkezését visszaigazoltuk</h2>
      <p className="mt-2 text-sm leading-6 text-slate-700">Az átvételi elismervényt elküldtük a megadott e-mail-címre. Kérjük, őrizd meg az üzenetet.</p>
      <dl className="mt-4 grid gap-2 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-[180px_1fr]"><dt className="font-bold text-slate-600">Nyilatkozat azonosítója</dt><dd className="font-black text-slate-950">{state.reference}</dd><dt className="font-bold text-slate-600">Beérkezés ideje</dt><dd className="text-slate-800">{state.receivedAt} (Europe/Budapest)</dd></dl>
      <p className="mt-4 text-xs leading-5 text-slate-500">Ez az automatikus üzenet a nyilatkozat beérkezését és annak tartalmát igazolja. A megadott adatok egyeztetése érdekében szükség esetén felvesszük veled a kapcsolatot.</p>
    </section>;
  }

  return <form ref={formRef} action={formAction} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7" aria-label="Elektronikus elállási nyilatkozat">
    <h2 className="text-xl font-black text-slate-950">Elektronikus nyilatkozat</h2>
    <p className="mt-2 text-sm leading-6 text-slate-600">A csillaggal jelölt adatok szükségesek. A rendelési azonosítót a rendelés-visszaigazoló e-mailben találod.</p>
    <div className="mt-5 grid gap-4 sm:grid-cols-2">
      <label className={label}>Vásárló neve *<input className={input} name="consumer_name" autoComplete="name" required minLength={2} maxLength={150} value={name} onChange={(event) => setName(event.target.value)} /></label>
      <label className={label}>Visszaigazolási e-mail-cím *<input className={input} name="consumer_email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} /></label>
      <label className={`${label} sm:col-span-2`}>Rendelési azonosító *<input className={input} name="order_number" autoComplete="off" required maxLength={19} placeholder="PAU-2026-0123456789" value={orderNumber} onChange={(event) => setOrderNumber(event.target.value.toUpperCase())} /><span className="mt-1 block font-normal text-slate-500">A formátum: PAU-évszám-10 karakteres kód.</span></label>
      <label className={`${label} sm:col-span-2`}>Postai cím <span className="font-normal text-slate-400">(nem kötelező)</span><input className={input} name="postal_address" autoComplete="street-address" maxLength={250} /></label>
    </div>
    <label className="mt-5 flex items-start gap-3 text-sm leading-6 text-slate-700"><input className="mt-1 h-4 w-4 accent-amber-500" type="checkbox" name="confirm_declaration" required /><span>Nyilatkozom, hogy elállok a megadott azonosítójú ajándékutalvány-vásárlási szerződéstől.</span></label>
    <div className="hidden" aria-hidden="true"><label>Weboldal<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
    {state.error && <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-semibold text-rose-800" role="alert">{state.error}</p>}
    {!review ? <button type="button" onClick={() => { if (formRef.current?.reportValidity()) setReview(true); }} className="mt-5 w-full rounded-xl bg-amber-400 px-5 py-3.5 text-sm font-black text-slate-950 transition hover:bg-amber-300">Nyilatkozat áttekintése</button> : <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
      <p className="text-xs font-black uppercase tracking-[.16em] text-amber-800">Kérjük, ellenőrizd a nyilatkozatot</p>
      <p className="mt-3 text-sm leading-6 text-slate-800">Alulírott <strong>{name}</strong>, a(z) <strong>{orderNumber || "[hiányzó rendelési azonosító]"}</strong> azonosítójú ajándékutalvány-vásárlási szerződéstől elállok. Az átvételi elismervényt erre a címre kérem: <strong>{email || "[hiányzó e-mail-cím]"}</strong>.</p>
      <div className="mt-4 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between"><button type="button" onClick={() => setReview(false)} className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-slate-700">Adatok módosítása</button><button type="submit" disabled={pending} className="rounded-xl bg-amber-400 px-5 py-3 text-sm font-black text-slate-950 transition hover:bg-amber-300 disabled:cursor-wait disabled:opacity-60">{pending ? "Nyilatkozat küldése…" : "Elállás megerősítése"}</button></div>
    </div>}
  </form>;
}
