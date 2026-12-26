import Link from "next/link";
import { ArrowRight, BookOpenCheck, CalendarDays, HeartHandshake, Wallet } from "lucide-react";

const benefits=[
  {Icon:HeartHandshake,title:"A te tempódban",text:"Az egyéni képességeidhez igazítjuk a képzés ütemét. Kérdezz bátran, úgy magyarázunk, hogy megértsd."},
  {Icon:Wallet,title:"Átlátható díjak",text:"Kedvező óradíjakkal, rejtett költségek nélkül. Tételesen látod, mire számíthatsz, mielőtt döntesz."},
  {Icon:BookOpenCheck,title:"Saját tanulói felület",text:"Kövesd a haladásod, nézd vissza az óráidat, és gyakorolj otthon is, külön díj nélkül."},
  {Icon:CalendarDays,title:"Türelmes oktatók, rugalmas órák",text:"Egyeztetünk veled az időpontokról. A vizsgán túl a biztonságos, önálló vezetés a cél."},
];
export default function StudentBenefits(){
  return <section id="ut-a-jogsihoz" className="scroll-mt-28 bg-[#1a2744] py-10 text-white md:py-14"><div className="mx-auto max-w-7xl px-6"><p className="text-xs font-black uppercase tracking-[.24em] text-amber-300">Miért Prémium?</p><h2 className="mt-2 text-3xl font-black sm:text-4xl">Nálunk a tanuló az első.</h2><p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300 md:text-base">Nem egyformán tanulunk. Ezért a képzést a tudásodhoz, a fejlődésedhez és a lehetőségeidhez igazítjuk.</p><div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{benefits.map(({Icon,title,text})=><article key={title} className="rounded-2xl border border-white/10 bg-[#15203a] p-5"><span className="grid h-12 w-12 place-items-center rounded-xl bg-amber-400/10 text-amber-300"><Icon className="h-6 w-6"/></span><h3 className="mt-4 text-lg font-black">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-300">{text}</p></article>)}</div><div className="mt-6 grid gap-3 sm:grid-cols-3">{["Egyeztetjük a képzést és az indulást","Elmélet, majd sikeres KRESZ-vizsga","Személyre szabott vezetés és forgalmi vizsga"].map((item,i)=><div key={item} className="flex items-center gap-3 text-sm font-semibold text-slate-200"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-amber-300/40 text-amber-300">{i+1}</span>{item}</div>)}</div><Link href="/erdeklodes" className="mt-6 inline-flex items-center gap-2 font-bold text-amber-300 hover:text-white">Beszéljük meg, melyik képzés illik hozzád <ArrowRight className="h-4 w-4"/></Link></div></section>;
}
