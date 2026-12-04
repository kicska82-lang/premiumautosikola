"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { submitGiftVoucherOrder, type GiftVoucherFormState } from "./actions";

const initialState: GiftVoucherFormState = {};
const money = (value: number) => new Intl.NumberFormat("hu-HU").format(value) + " Ft";
const input = "mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-100";
const label = "block text-sm font-bold text-slate-800";

export default function GiftVoucherForm() {
  const [state, formAction, pending] = useActionState(submitGiftVoucherOrder, initialState);
  const [amount, setAmount] = useState("50000");
  const amountNumber = Math.max(0, Number(amount) || 0);

  if (state.success && state.orderNumber) {
    return <section className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-xl sm:p-8" aria-live="polite">
      <div className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-100 text-2xl text-emerald-800">✓</div>
      <h2 className="mt-4 text-2xl font-black text-slate-950">Rögzítettük a rendelést</h2>
      <p className="mt-2 text-slate-600">A rendelési azonosító: <strong className="text-slate-950">{state.orderNumber}</strong></p>
      {state.emailSent ? <p className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">A visszaigazolást elküldtük a megadott e-mail-címre.</p> : state.emailWarning && <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm font-semibold text-amber-900">{state.emailWarning}</p>}
      <div className="mt-5 rounded-2xl bg-slate-50 p-5 text-sm leading-6 text-slate-700">
        <p className="font-bold text-slate-950">Utalás adatai</p>
        <p className="mt-2">Kedvezményezett: Prémium Autósiskola</p>
        <p>Bankszámlaszám: <strong>10410400-00000190-33608936</strong></p>
        <p>Összeg: <strong>{money(amountNumber)}</strong></p>
        <p>Közlemény: <strong>{state.orderNumber}</strong></p>
      </div>
      <p className="mt-4 text-sm leading-6 text-slate-600">A számla kiállítása után az utalvány aktiválódik, és a kiállítás napjától számítva 1 évig használható fel. Kizárólag a számlán megnevezett személy használhatja; nem átruházható, pénzre nem váltható. Ez az utalvány megvásárlásáról szól, nem a megajándékozott képzésre történő beiratkozása; a járművezetői képzéshez külön jelentkezés és külön képzési szerződés szükséges.</p>
      <p className="mt-4 text-sm"><Link className="font-bold text-amber-700 underline" href="/ajandekutalvany/elallas">Elállás a szerződéstől</Link></p>
      <p className="mt-4 text-sm"><a className="font-bold text-amber-700 underline" href="mailto:info@premiumautosiskola.hu">Kérdésed van? Írj nekünk.</a></p>
    </section>;
  }

  return <form action={formAction} className="space-y-6" aria-label="Ajándékutalvány rendelése">
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-900/5 sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <div><p className="text-xs font-black uppercase tracking-[.18em] text-amber-700">01 · Ajándék összege</p><h2 className="mt-2 text-xl font-black text-slate-950">Mekkora értékű legyen?</h2></div>
        <span className="rounded-2xl bg-amber-50 px-3 py-2 text-sm font-black text-amber-800">HUF</span>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[25000, 50000, 100000, 150000].map((value) => <button key={value} type="button" onClick={() => setAmount(String(value))} aria-pressed={amount === String(value)} className={`rounded-xl border px-3 py-3 text-sm font-extrabold transition ${amount === String(value) ? "border-amber-500 bg-amber-400 text-slate-950" : "border-slate-200 bg-white text-slate-700 hover:border-amber-400"}`}>{money(value)}</button>)}
      </div>
      <label className={`${label} mt-5`} htmlFor="amount_huf">Választható egyedi összeg</label>
      <div className="relative"><input id="amount_huf" name="amount_huf" type="number" min="1000" max="2000000" step="1000" required value={amount} onChange={(event) => setAmount(event.target.value)} className={`${input} pr-14 text-xl font-black`} /><span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-slate-500">Ft</span></div>
      <p className="mt-2 text-xs text-slate-500">1 000–2 000 000 Ft között, ezer forintonként választható. A megadott összeg a fizetendő végösszeg, külön ÁFA nem kerül felszámításra.</p>
    </section>

    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-900/5 sm:p-7">
      <p className="text-xs font-black uppercase tracking-[.18em] text-amber-700">02 · Számlázási adatok</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className={label}>Vásárló neve<input className={input} name="purchaser_name" autoComplete="name" required maxLength={150} /></label>
        <label className={label}>E-mail-cím<input className={input} name="purchaser_email" type="email" autoComplete="email" required maxLength={254} /></label>
        <label className={label}>Számlázási név — az utalvány felhasználója<input className={input} name="billing_name" autoComplete="billing name" required minLength={2} maxLength={150} /><span className="mt-1 block font-normal text-slate-500">A számlát erre a névre állítjuk ki, és az utalvány is ehhez a személyhez kötött.</span></label>
        <label className={label}>Adószám (ha számlához szükséges)<input className={input} name="billing_tax_number" autoComplete="off" maxLength={30} /></label>
        <label className={label}>Irányítószám<input className={input} name="billing_postal_code" autoComplete="billing postal-code" required maxLength={12} /></label>
        <label className={label}>Település<input className={input} name="billing_city" autoComplete="billing address-level2" required maxLength={100} /></label>
        <label className={`${label} sm:col-span-2`}>Számlázási cím<input className={input} name="billing_address" autoComplete="billing street-address" required maxLength={200} /></label>
      </div>
    </section>

    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-900/5 sm:p-7">
      <p className="text-xs font-black uppercase tracking-[.18em] text-amber-700">03 · Személyes üzenet</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className={`${label} sm:col-span-2`}>Rövid kísérőüzenet <span className="font-normal text-slate-400">(nem kötelező)</span><textarea className={`${input} min-h-24 resize-y`} name="gift_message" maxLength={240} placeholder="Például: Sok biztonságos kilométert és sikeres vizsgát kívánunk!" /></label>
      </div>
    </section>

    <section className="rounded-3xl border border-amber-200 bg-amber-50/80 p-5 sm:p-7">
      <p className="text-xs font-black uppercase tracking-[.18em] text-amber-800">04 · Megrendelés áttekintése</p>
      <div className="mt-4 flex items-center justify-between gap-3 border-b border-amber-200 pb-4"><span className="text-slate-700">Ajándékutalvány értéke</span><strong className="text-xl text-slate-950">{money(amountNumber)}</strong></div>
      <p className="mt-4 text-sm leading-6 text-slate-700">A rendelés elküldése után megkapod az utalási adatokat. A befizetés ellenőrzése és a számla kiállítása után aktiváljuk az egyedi azonosítójú utalványt, amely a számlán szereplő személy nevére szól. Elméleti és gyakorlati képzés díjára, egy összegben használható fel, a számla kiállításától számított 1 évig. Önkéntes visszatérítésre és készpénzre váltásra nincs lehetőség; a kötelező jogszabályi fogyasztói jogok ettől nem korlátozódnak.</p>
      <p className="mt-3 rounded-xl border border-sky-200 bg-sky-50 p-4 text-sm leading-6 text-sky-950"><strong>Az utalvány vásárlása nem képzési beiratkozás.</strong> A megajándékozottnak külön kell jelentkeznie a járművezetői képzésre; a képzési szerződés a beiratkozáskor, külön jön létre. <Link className="font-bold underline" href="/ajandekutalvany/feltetelek">Részletes vásárlási feltételek</Link> · <Link className="font-bold underline" href="/ajandekutalvany/elallas">Elállás a szerződéstől</Link></p>
      <label className="mt-5 flex items-start gap-3 text-sm leading-6 text-slate-700"><input className="mt-1 h-4 w-4 accent-amber-500" type="checkbox" name="privacy_consent" required /><span>Elolvastam az <Link className="font-bold text-amber-800 underline" href="/adatkezeles" target="_blank">adatkezelési tájékoztatót</Link>, és tudomásul veszem, hogy a rendelés és számlázás teljesítéséhez megadott adataimat kezelik.</span></label>
      <label className="mt-3 flex items-start gap-3 text-sm leading-6 text-slate-700"><input className="mt-1 h-4 w-4 accent-amber-500" type="checkbox" name="purchase_terms" required /><span>Elfogadom az <Link className="font-bold text-amber-800 underline" href="/ajandekutalvany/feltetelek" target="_blank">ajándékutalvány vásárlási feltételeit</Link>. Tudomásul veszem, hogy ez a megrendelés az ajándékutalvány megvásárlására vonatkozik; a megajándékozott képzésre történő beiratkozása és képzési szerződése külön történik. A megrendelés fizetési kötelezettséggel jár. Az utalvány névre szóló, nem átruházható, a számla kiállításától számított 1 évig érvényes, és készpénzre nem váltható; a kötelező jogszabályi fogyasztói jogok fennmaradnak.</span></label>
      <div className="hidden" aria-hidden="true"><label>Ne töltsd ki<input name="honeypot" tabIndex={-1} autoComplete="off" /></label></div>
      {state.error && <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-semibold text-rose-800" role="alert">{state.error}</p>}
      <button disabled={pending || amountNumber < 1000 || amountNumber > 2000000} className="mt-6 w-full rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-5 py-4 text-base font-black text-slate-950 shadow-lg shadow-amber-500/20 transition hover:from-amber-300 hover:to-amber-400 disabled:cursor-wait disabled:opacity-60">{pending ? "Rendelés rögzítése…" : `Fizetési kötelezettséggel járó megrendelés · ${money(amountNumber)}`}</button>
      <p className="mt-3 text-center text-xs leading-5 text-slate-500">A megrendelés után banki átutalással tudsz fizetni. A kártya a befizetés igazolása után aktiválódik.</p>
    </section>
  </form>;
}
