import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, BookOpenCheck, CarFront, Gift, HeartHandshake, ShieldCheck } from "lucide-react";
import Footer from "@/app/components/Footer";
import Header from "@/app/components/Header";
import GiftVoucherForm from "./GiftVoucherForm";

export const metadata: Metadata = {
  title: "Ajándékutalvány – adj magabiztosságot és szabadságot",
  description: "Lepd meg szerettedet Prémium Autósiskola ajándékutalvánnyal, amely elméleti és gyakorlati képzésre is felhasználható.",
};

const reasons = [
  { icon: Gift, title: "Személyes, mégis szabad választás", copy: "Te adod az értéket, ő pedig eldöntheti, mikor és melyik képzési lépéshez használja fel." },
  { icon: BookOpenCheck, title: "Elméletre és gyakorlatra is", copy: "A támogatás a KRESZ-elmélethez vagy a gyakorlati vezetéshez is hozzájárulhat." },
  { icon: CarFront, title: "Több mint egy ajándék", copy: "Egy fontos mérföldkőhöz segít: az önállósághoz, a magabiztos közlekedéshez és a jogosítványhoz." },
];

export default function GiftVoucherPage() {
  return <><Header /><main className="min-h-screen bg-[#f4f7fc] pb-20 pt-28 text-slate-900 sm:pt-32">
    <section className="relative isolate overflow-hidden bg-[#101a31] text-white">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_82%_15%,rgba(246,190,53,.28),transparent_34%),radial-gradient(ellipse_at_18%_95%,rgba(53,91,150,.45),transparent_42%)]" />
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[1.05fr_.95fr] lg:gap-16 lg:py-20">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-300/10 px-4 py-2 text-xs font-black uppercase tracking-[.18em] text-amber-300"><Gift className="h-4 w-4" /> Ajándék, amivel elindulhat valami</p>
          <h1 className="mt-6 max-w-3xl text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">A jogosítványhoz vezető út <span className="text-amber-300">szép ajándék</span> lehet.</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">Karácsonyra adj több lehetőséget egy tárgynál: segítsd szerettedet az önállóság, az első saját utak és a magabiztos vezetés felé.</p>
          <div className="mt-8 flex flex-wrap gap-3"><a href="#rendeles" className="rounded-xl bg-amber-400 px-6 py-3.5 font-black text-slate-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-300">Ajándékutalványt választok</a><Link href="/kepzesek" className="rounded-xl border border-white/20 px-6 py-3.5 font-bold text-white transition hover:border-amber-300/60 hover:text-amber-200">Képzéseink megtekintése</Link></div>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-300"><span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-300" />Egyedi azonosító</span><span className="inline-flex items-center gap-2"><BadgeCheck className="h-4 w-4 text-amber-300" />Elméletre vagy vezetésre</span><span className="inline-flex items-center gap-2"><HeartHandshake className="h-4 w-4 text-rose-300" />1 évig használható</span></div>
        </div>
        <div className="mx-auto w-full max-w-[500px] rotate-[1deg] rounded-[30px] border border-amber-300/40 bg-gradient-to-br from-[#26395d] via-[#172542] to-[#0d162a] p-5 shadow-[0_32px_90px_rgba(0,0,0,.4)] sm:p-7">
          <div className="rounded-[22px] border border-white/10 bg-[#0b1427]/60 p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4"><div><p className="text-xs font-black uppercase tracking-[.24em] text-amber-300">Prémium Autósiskola</p><p className="mt-1 text-[10px] font-semibold uppercase tracking-[.3em] text-slate-400">Nyíregyháza</p></div><div className="grid h-12 w-12 place-items-center rounded-2xl bg-amber-300 text-slate-950"><Gift className="h-6 w-6" /></div></div>
            <div className="mt-9 border-y border-dashed border-white/20 py-7"><p className="text-xs font-bold uppercase tracking-[.22em] text-slate-400">Ajándékutalvány</p><p className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Egy új útra</p><p className="mt-3 max-w-xs text-sm leading-6 text-slate-300">Elméleti képzéshez és gyakorlati vezetéshez is felhasználható.</p></div>
            <div className="mt-6 flex items-end justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-slate-400">Érték</p><p className="mt-1 text-lg font-black text-amber-300">az általad választott összeg</p></div><div className="flex h-10 items-end gap-[3px] opacity-70" aria-hidden="true">{[12, 4, 8, 3, 10, 5, 3, 12, 6, 4, 11, 3, 7, 4, 12, 3, 8, 5, 11, 3].map((width, index) => <span key={index} className="h-9 bg-amber-200" style={{ width }} />)}</div></div>
            <p className="mt-7 text-[10px] font-semibold tracking-[.12em] text-slate-500">EGYEDI KÓD · FIZETÉS UTÁN AKTIVÁLJUK</p>
          </div>
          <p className="mt-4 text-center text-xs font-semibold text-slate-400">Digitális formában érkezik, otthon kinyomtatható.</p>
        </div>
      </div>
    </section>

    <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="mx-auto max-w-3xl text-center"><p className="text-xs font-black uppercase tracking-[.22em] text-amber-700">Miért jó ajándék?</p><h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Egy lépéssel közelebb a szabadsághoz</h2><p className="mt-4 text-base leading-7 text-slate-600">A jogosítvány sokaknak több, mint egy okmány: új lehetőséget jelent tanulásban, munkában és a mindennapokban. Az ajándékutalvány egy biztató kezdőlökés.</p></div>
      <div className="mt-8 grid gap-4 md:grid-cols-3">{reasons.map(({ icon: Icon, title, copy }) => <article key={title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><div className="grid h-11 w-11 place-items-center rounded-xl bg-[#14213b] text-amber-300"><Icon className="h-5 w-5" /></div><h3 className="mt-4 text-lg font-black text-slate-950">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{copy}</p></article>)}</div>
    </section>

    <section id="rendeles" className="mx-auto grid max-w-7xl scroll-mt-24 gap-8 px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
      <div><p className="text-xs font-black uppercase tracking-[.22em] text-amber-700">Ajándékozz vezetési élményt</p><h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950">Rendeld meg az ajándékutalványt</h2><p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">Válaszd ki az összeget, add meg a számlázási adatokat, és írd meg, kinek szánod. A rendelést banki átutalással lehet kiegyenlíteni; fizetés-visszaigazolás után az egyedi kód aktiválódik.</p><p className="mt-3 rounded-xl border border-sky-200 bg-sky-50 p-4 text-sm leading-6 text-sky-950"><strong>Fontos különbség:</strong> ezen az oldalon csak az ajándékutalványt rendeled meg. A megajándékozott nem kerül automatikusan képzésbe; a járművezetői képzésre később külön jelentkezik, és a képzési szerződést akkor köti meg. <Link className="font-bold underline" href="/ajandekutalvany/feltetelek">Vásárlási feltételek</Link> · <Link className="font-bold underline" href="/ajandekutalvany/elallas">Elállás a szerződéstől</Link></p><p className="mt-3 text-sm text-slate-600">Megnéznéd előre a kártyát? <Link href="/ajandekutalvany/minta" className="font-bold text-amber-800 underline decoration-amber-400 underline-offset-4">Nyomtatható ajándékkártya-minta</Link></p><div className="mt-6"><GiftVoucherForm /></div></div>
      <aside className="space-y-4 lg:sticky lg:top-28"><div className="rounded-3xl bg-[#111c34] p-6 text-white shadow-xl"><p className="text-xs font-black uppercase tracking-[.18em] text-amber-300">Így működik</p><ol className="mt-5 space-y-4 text-sm leading-6 text-slate-300"><li className="flex gap-3"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-amber-300 font-black text-slate-950">1</span><span><strong className="text-white">Válassz értéket</strong><br />Te döntöd el, mekkora segítséget adsz.</span></li><li className="flex gap-3"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-amber-300 font-black text-slate-950">2</span><span><strong className="text-white">Utalj át</strong><br />A rendelési azonosító legyen a közleményben.</span></li><li className="flex gap-3"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-amber-300 font-black text-slate-950">3</span><span><strong className="text-white">Add át örömmel</strong><br />A számla kiállítása és az utalvány aktiválása után e-mailben küldjük a nyomtatható kártyát.</span></li></ol></div><div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-950"><strong>Érvényesség és névre szólás</strong><p className="mt-2">Az utalvány a számla kiállításának napjától számított 1 évig, egy összegben használható fel. A számlán megnevezett személy használhatja; az utalvány nem átruházható és készpénzre nem váltható.</p><Link className="mt-2 inline-block font-bold text-amber-900 underline" href="/ajandekutalvany/feltetelek">Részletes vásárlási feltételek</Link><p className="mt-2 text-xs">A kötelező fogyasztói jogokat a feltételek nem zárják ki.</p></div><div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm leading-6 text-slate-600"><strong className="text-slate-900">Segítünk, ha kérdésed van</strong><p className="mt-2"><a className="font-bold text-amber-800 underline" href="tel:+36203137137">+36 20 313 7137</a><br /><a className="font-bold text-amber-800 underline" href="mailto:info@premiumautosiskola.hu">info@premiumautosiskola.hu</a></p></div></aside>
    </section>
  </main><Footer settings={null} /></>;
}
