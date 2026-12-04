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
    title: "2. Az utalvány és a képzési jogviszony elkülönülése",
    body: <>Az ajándékutalvány a rajta feltüntetett pénzösszeg erejéig a Prémium Autósiskolánál elérhető elméleti vagy gyakorlati járművezető-képzés díjához használható fel. Az online utalványvásárlás külön, fizetős vásárlási ügylet a Prémium Oktatás Kft. és a vásárló között; ez kizárólag az utalványról szól, nem jelent képzésre történő beiratkozást, és nem hozza létre a megajándékozott képzési szerződését. A megajándékozottnak később külön kell jelentkeznie a választott járművezetői képzésre; a képzési szerződés és annak feltételei a beiratkozáskor külön kerülnek rendezésre. Az utalvány a számlán megnevezett személy részére szól, nem ruházható át, és készpénzre nem váltható. Egy alkalommal, egy összegben használható fel; készpénzes különbözetet nem fizetünk vissza. Ha a választott szolgáltatás díja meghaladja az utalvány értékét, a különbözetet a felhasználó fizeti meg.</>,
  },
  {
    title: "3. Rendelés és fizetés",
    body: <>A vásárló az online űrlapon adja meg a kívánt összeget, a kapcsolattartási és számlázási adatokat, valamint a számlán feltüntetendő, egyben az utalvány felhasználójaként megjelölt személy nevét. A megrendelés fizetési kötelezettséggel jár; a fizetendő végösszeg a megrendelés gombján is látható. A rendelés banki átutalással fizetendő; a közleményben fel kell tüntetni a rendelési azonosítót. A rendszer a rendelés beérkezéséről visszaigazolást küld. A befizetés beérkezése és a számla kiállítása után aktiváljuk az utalványt, majd e-mailben elküldjük a nyomtatható kártyát. A képzési szerződés ettől elkülönül: azt a kedvezményezett a későbbi képzésre jelentkezéskor köti meg.</>,
  },
  {
    title: "4. Érvényesség, visszaváltás és visszatérítés",
    body: <>Az utalvány a számla kiállításának napjától számított <strong>1 évig</strong> érvényes; a lejárat napja a kártyán is szerepel. A lejárati idő után az utalvány nem használható fel. Az utalvány önkéntes visszaváltására, készpénzre váltására vagy a lejárat után fennmaradó érték kifizetésére nincs lehetőség. Ez a rendelkezés nem korlátozza azokat a fogyasztói elállási vagy felmondási jogokat, amelyeket jogszabály kötelezően biztosít.</>,
  },
  {
    title: "5. Jogszabályi elállás és panasz",
    body: <>A fogyasztó az online, távollévők között kötött fogyasztói szerződéstől a 45/2014. (II. 26.) Korm. rendelet szerinti feltételekkel és határidőben állhat el. A rendelet szolgáltatási szerződés esetén főszabályként a szerződés megkötésétől számított 14 napos határidőt ír elő. Az elálláshoz nem kell indokot megadni. A jog gyakorlásához használd az <Link className="font-bold text-amber-300 underline" href="/ajandekutalvany/elallas">elektronikus elállási funkciót</Link>; az elállási nyilatkozat postán vagy e-mailben is elküldhető. Az elállási funkció a fogyasztó nevét, a szerződést azonosító rendelési számot és a visszaigazolásra szolgáló e-mail-címet kéri, majd az átvételről az elállás tartalmának és beérkezési dátumának, időpontjának feltüntetésével küld e-mailt. Jogszabályon alapuló érvényes elállás esetén az esetleges visszatérítésre a rendelet szabályai vonatkoznak; az önkéntes visszaváltás kizárása ezeket a jogokat nem korlátozza. Panasz esetén írj az <a className="font-bold text-amber-300 underline" href="mailto:info@premiumautosiskola.hu">info@premiumautosiskola.hu</a> címre, vagy postai úton a Prémium Oktatás Kft. székhelyére. A részletes jogszabályi szöveg a <a className="font-bold text-amber-300 underline" href="https://njt.jog.gov.hu/jogszabaly/2014-45-20-22" target="_blank" rel="noreferrer">Nemzeti Jogszabálytárban</a> olvasható.</>,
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
      <p className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-5 leading-7 text-amber-950">Az utalvány egy évig használható fel, névre szóló és készpénzre nem váltható. Az utalvány megvásárlása nem jelenti a képzésre való beiratkozást; képzési szerződés csak a későbbi jelentkezéskor jön létre. A feltételek nem zárják ki a kötelező jogszabályi fogyasztói jogokat.</p>
      <div className="mt-7 space-y-4">{sections.map((section) => <section key={section.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"><h2 className="text-xl font-black text-slate-950">{section.title}</h2><p className="mt-3 leading-7 text-slate-700">{section.body}</p></section>)}</div>
      <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"><h2 className="text-xl font-black text-slate-950">Elállási nyilatkozat-minta</h2><p className="mt-3 leading-7 text-slate-700">Címzett: Prémium Oktatás Kft., 4400 Nyíregyháza, Toldi utca 69. 1. em. 11. ajtó, info@premiumautosiskola.hu.</p><p className="mt-3 rounded-xl bg-slate-50 p-4 leading-7 text-slate-700">Alulírott kijelentem, hogy elállok az alábbi ajándékutalvány-vásárlási szerződéstől.<br />Rendelési/szerződésazonosító: ____________________<br />Vásárló neve: ____________________<br />E-mail-cím: ____________________<br />Postai cím: ____________________<br />Dátum: ____________________</p><p className="mt-3 text-sm leading-6 text-slate-600">A fenti minta helyett az <Link className="font-bold text-amber-800 underline" href="/ajandekutalvany/elallas">elektronikus elállási funkciót</Link> is használhatod.</p></section>
    </article>
  </main><Footer settings={null} /></>;
}
