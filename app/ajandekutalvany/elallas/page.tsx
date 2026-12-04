import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/app/components/Footer";
import Header from "@/app/components/Header";
import VoucherWithdrawalForm from "./VoucherWithdrawalForm";

export const metadata: Metadata = {
  title: "Elállás a szerződéstől · Ajándékutalvány",
  description: "Elektronikus elállási nyilatkozat az ajándékutalvány vásárlásához.",
};

export default function GiftVoucherWithdrawalPage() {
  return <><Header /><main className="min-h-screen bg-[#f4f7fc] px-5 pb-20 pt-28 text-slate-900 sm:px-8 sm:pt-32">
    <article className="mx-auto max-w-3xl">
      <Link href="/ajandekutalvany" className="text-sm font-bold text-amber-800 underline decoration-amber-400 underline-offset-4">← Vissza az ajándékutalványhoz</Link>
      <p className="mt-8 text-xs font-black uppercase tracking-[.2em] text-amber-700">Prémium Autósiskola · Nyíregyháza</p>
      <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Elállás a szerződéstől</h1>
      <p className="mt-4 leading-7 text-slate-700">Ezen az oldalon a fogyasztó elektronikus nyilatkozatot küldhet az ajándékutalvány online vásárlásával kapcsolatban. Add meg a vásárló nevét, a rendelési azonosítót és azt az e-mail-címet, amelyre az átvételi elismervényt kéred. Indokolást nem kell megadnod. A fogyasztó szolgáltatási szerződés esetén főszabályként a szerződés megkötésétől számított 14 napon belül gyakorolhatja elállási jogát.</p>
      <p className="mt-3 rounded-2xl border border-sky-200 bg-sky-50 p-5 text-sm leading-6 text-sky-950"><strong>Ez az utalványvásárlásra vonatkozik, nem a járművezetői képzésre.</strong> Az utalvány megvásárlása nem iratja be a kedvezményezettet képzésre. A képzésre később külön jelentkezik, és a képzési szerződést akkor köti meg. Az esetleges képzési szerződésre vonatkozó nyilatkozatot külön kell benyújtani.</p>
      <div className="mt-7"><VoucherWithdrawalForm /></div>
      <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 text-sm leading-6 text-slate-700 shadow-sm">
        <h2 className="font-black text-slate-950">Jogszabályi tájékoztatás</h2>
        <p className="mt-2">A fogyasztót az irányadó jogszabályi feltételek szerint elállási jog illetheti meg. A 45/2014. (II. 26.) Korm. rendelet szolgáltatási szerződés esetén főszabályként a szerződés megkötésétől számított 14 napot határoz meg. A jogszabály szerinti esetleges visszatérítés nem azonos az önkéntes utalvány-visszaváltással.</p>
        <p className="mt-2">A nyilatkozat postán vagy e-mailben is elküldhető a <a className="font-bold text-amber-800 underline" href="mailto:info@premiumautosiskola.hu">info@premiumautosiskola.hu</a> címre. A hivatalos szabály a <a className="font-bold text-amber-800 underline" href="https://njt.jog.gov.hu/jogszabaly/2014-45-20-22" target="_blank" rel="noreferrer">Nemzeti Jogszabálytárban</a> olvasható.</p>
        <p className="mt-2"><Link className="font-bold text-amber-800 underline" href="/ajandekutalvany/feltetelek">Ajándékutalvány vásárlási feltételek</Link> · <Link className="font-bold text-amber-800 underline" href="/adatkezeles">Adatkezelési tájékoztató</Link></p>
      </section>
    </article>
  </main><Footer settings={null} /></>;
}
