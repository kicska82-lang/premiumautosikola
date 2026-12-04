import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/app/components/Footer";
import Header from "@/app/components/Header";

export const metadata: Metadata = {
  title: "Ajándékutalvány vásárlási feltételek · Prémium Autósiskola",
  description: "A Prémium Autósiskola ajándékutalványainak vásárlási és felhasználási feltételei.",
};

const sections = [
  {
    title: "1. Szolgáltató",
    body: <>Az ajándékutalvány kibocsátója a <strong>Prémium Oktatás Kft.</strong> (Cg. 15-09-086978, adószám: 27289936-1-15), kereskedelmi nevén Prémium Autósiskola. Székhely: 4400 Nyíregyháza, Toldi utca 69. 1. em. 11. ajtó. Ügyfélfogadó iroda: 4400 Nyíregyháza, Széchenyi utca 17. földszint 2U. Elérhetőség: <a className="font-bold text-amber-300 underline" href="mailto:info@premiumautosiskola.hu">info@premiumautosiskola.hu</a>, +36 20 313 7137, +36 30 235 2597.</>,
  },
  {
    title: "2. Az utalvány rendeltetése és névre szólása",
    body: <>Az utalvány a rajta feltüntetett pénzösszeg értékében, a Prémium Autósiskolánál elérhető elméleti vagy gyakorlati járművezető-képzés díjára használható fel. Az utalvány a számlán megnevezett személy részére szól, nem ruházható át, és készpénzre nem váltható. Egy alkalommal, egy összegben használható fel; készpénzes különbözetet nem fizetünk vissza. Ha a választott szolgáltatás díja meghaladja az utalvány értékét, a különbözetet a felhasználó fizeti meg.</>,
  },
  {
    title: "3. Rendelés és fizetés",
    body: <>A vásárló az online űrlapon adja meg a kívánt összeget, a kapcsolattartási és számlázási adatokat, valamint a kedvezményezett nevét. A rendelés banki átutalással fizetendő; a közleményben fel kell tüntetni a rendelési azonosítót. A fizetendő végösszeg az űrlapon és a rendelési visszaigazolásban látható. A befizetés beérkezése és a számla kiállítása után aktiváljuk az utalványt, majd e-mailben elküldjük a nyomtatható kártya elérhetőségét.</>,
  },
  {
    title: "4. Érvényesség, visszaváltás és visszatérítés",
    body: <>Az utalvány a számla kiállításának napjától számított <strong>1 évig</strong> érvényes; a lejárat napja a kártyán is szerepel. A lejárati idő után az utalvány nem használható fel. Az utalvány önkéntes visszaváltására, készpénzre váltására vagy a lejárat után fennmaradó érték kifizetésére nincs lehetőség. Ez a rendelkezés nem korlátozza azokat a fogyasztói elállási vagy felmondási jogokat, amelyeket jogszabály kötelezően biztosít.</>,
  },
  {
    title: "5. Elállás és panasz",
    body: <>A fogyasztót az online, távollévők között kötött szerződésnél a jogszabályban meghatározott elállási vagy felmondási jog illetheti meg. E jog gyakorlásához, illetve panasz esetén kérjük, írj az <a className="font-bold text-amber-300 underline" href="mailto:info@premiumautosiskola.hu">info@premiumautosiskola.hu</a> címre, vagy postai úton a Prémium Oktatás Kft. székhelyére. A jogszabályi határidők és feltételek minden esetben irányadók; a vásárlási feltételek nem szűkítik azokat.</>,
  },
  {
    title: "6. Személyes adatok",
    body: <>A rendelés során megadott adatok kezeléséről az <Link className="font-bold text-amber-300 underline" href="/adatkezeles">Adatkezelési tájékoztató</Link> rendelkezik.</>,
  },
];

export default function GiftVoucherTermsPage() {
  return <><Header /><main className="min-h-screen bg-[#f4f7fc] px-5 pb-20 pt-28 text-slate-900 sm:px-8 sm:pt-32">
    <article className="mx-auto max-w-4xl">
      <Link href="/ajandekutalvany" className="text-sm font-bold text-amber-800 underline decoration-amber-400 underline-offset-4">← Vissza az ajándékutalványhoz</Link>
      <p className="mt-8 text-xs font-black uppercase tracking-[.2em] text-amber-700">Prémium Autósiskola · Nyíregyháza</p>
      <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Ajándékutalvány vásárlási feltételek</h1>
      <p className="mt-3 text-sm text-slate-500">Hatályos: 2026. december 4.</p>
      <p className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-5 leading-7 text-amber-950">Az utalvány egy évig használható fel, névre szóló és készpénzre nem váltható. A feltételek nem zárják ki a kötelező jogszabályi fogyasztói jogokat.</p>
      <div className="mt-7 space-y-4">{sections.map((section) => <section key={section.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"><h2 className="text-xl font-black text-slate-950">{section.title}</h2><p className="mt-3 leading-7 text-slate-700">{section.body}</p></section>)}</div>
    </article>
  </main><Footer settings={null} /></>;
}
