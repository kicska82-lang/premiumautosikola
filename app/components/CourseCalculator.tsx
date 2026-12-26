"use client";
import Link from "next/link";
import { ArrowRight, Calculator, Minus, Plus } from "lucide-react";
import { useState } from "react";
import { calculateTrainingCost, formatForints } from "@/lib/course-price";
import type { Course } from "@/types/content";
import { courseSlug } from "@/lib/course-details";

function amount(value: string | null | undefined) {
  return Number((value ?? "").replace(/[^0-9]/g,"")) || 0;
}
function requiredLessonCount(course: Course) {
  return (course.price_details ?? []).filter(d=>/járműkezelési|forgalmi/i.test(d.label)).reduce((n,d)=>n+(Number(d.value.match(/^\s*(\d+)\s*×/)?.[1])||0),0);
}
export default function CourseCalculator({ courses }: { courses: Course[] }) {
  const available=courses.filter(c=>calculateTrainingCost(c.price_details,c.price)>0);
  const [selectedId,setSelectedId]=useState(available.find(c=>courseSlug(c)==="b-kategoria")?.id ?? available[0]?.id ?? "");
  const [extra,setExtra]=useState(0);
  const course=available.find(c=>c.id===selectedId)??available[0];
  if(!course) return null;
  const training=calculateTrainingCost(course.price_details,course.price), exam=amount(course.exam_fee);
  const rate=amount(course.price_details?.find(d=>/pótóra/i.test(d.label))?.value);
  const required=requiredLessonCount(course), extras=rate*extra, total=training+exam+extras;
  return <section id="kalkulator" aria-labelledby="kalkulator-cim" className="scroll-mt-28 rounded-3xl border border-amber-400/30 bg-gradient-to-br from-[#233251] to-[#111a31] p-5 text-white md:p-8">
    <div className="flex items-start gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber-400/15 text-amber-300"><Calculator className="h-5 w-5"/></span><div><p className="text-xs font-bold uppercase tracking-[.2em] text-amber-300">Díjkalkulátor</p><h2 id="kalkulator-cim" className="mt-1 text-2xl font-black md:text-3xl">Mennyibe kerül a jogosítványom?</h2></div></div>
    <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_.85fr]">
      <div className="space-y-5">
        <label className="block text-sm font-bold">Választott képzés<select className="mt-2 block w-full rounded-xl border border-white/20 bg-[#101a31] p-3 text-white" value={course.id} onChange={e=>{setSelectedId(e.target.value);setExtra(0)}}>{available.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></label>
        <div><p className="text-sm font-bold">További pótórák a minimum felett</p><div className="mt-2 flex items-center gap-4"><button type="button" aria-label="Pótóra csökkentése" disabled={extra===0} onClick={()=>setExtra(n=>Math.max(0,n-1))} className="grid h-11 w-11 place-items-center rounded-xl border border-white/20 bg-white/10 disabled:opacity-40"><Minus className="h-5 w-5"/></button><output className="min-w-16 text-center text-2xl font-black text-amber-300">{extra} óra</output><button type="button" aria-label="Pótóra növelése" disabled={!rate||extra>=100} onClick={()=>setExtra(n=>Math.min(100,n+1))} className="grid h-11 w-11 place-items-center rounded-xl border border-white/20 bg-white/10 disabled:opacity-40"><Plus className="h-5 w-5"/></button></div><p className="mt-2 text-xs text-slate-300">{required>0?required+" fizetendő alapóra (vizsgaórával együtt). ":""}{rate>0?"Pótóra: "+formatForints(rate)+"/óra.":"A pótóra díja egyeztetés alapján."}</p></div>
        <p className="rounded-xl border border-white/10 bg-black/15 p-3 text-xs leading-5 text-slate-300">Becslés a jelenleg közzétett díjakból. Az orvosi alkalmasság, az esetleg szükséges elsősegély és ismétlővizsga, valamint egyéb külső díjak külön fizetendők. Az óraszámot a haladásod és az előírt követelmények határozzák meg.</p>
      </div>
      <div className="rounded-2xl border border-amber-400/35 bg-black/20 p-5"><p className="text-sm text-slate-300">Becsült képzési és vizsgaköltség</p><p className="mt-1 text-xs font-bold text-amber-300">Részletfizetési lehetőség, egyénileg egyeztetve</p><p className="mt-2 text-4xl font-black text-amber-300" aria-live="polite">{formatForints(total)}</p><dl className="mt-4 space-y-3 border-t border-white/10 pt-4 text-sm"><div className="flex justify-between gap-2"><dt>Képzési díj</dt><dd className="font-bold">{formatForints(training)}</dd></div><div className="flex justify-between gap-2"><dt>Vizsgadíj</dt><dd className="font-bold">{exam?formatForints(exam):"Egyeztetendő"}</dd></div><div className="flex justify-between gap-2"><dt>{extra} pótóra</dt><dd className="font-bold">{formatForints(extras)}</dd></div></dl><Link href={"/erdeklodes?course="+encodeURIComponent(course.id)} className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-amber-400 p-3 font-black text-slate-950 hover:bg-amber-300">Érdeklődöm <ArrowRight className="h-4 w-4"/></Link><Link href={"/online-jelentkezes?course="+encodeURIComponent(course.id)} className="mt-3 block text-center text-sm font-bold text-amber-300 underline underline-offset-4">Már döntöttem, beiratkozom</Link></div>
    </div>
  </section>;
}
