import Link from "next/link";
import { ArrowRight, CarFront, ChevronDown, Wallet } from "lucide-react";
import CourseCards from "./CourseCards";
import CourseCalculator from "./CourseCalculator";
import type { Course } from "@/types/content";
import { courseSlug } from "@/lib/course-details";
import { calculateTrainingCost, formatForints } from "@/lib/course-price";
import { isAutomaticTransmission } from "@/lib/car-display";
import type { Car } from "@/types/content";
import type { PromotionState } from "@/lib/january-promotion";

export default function Courses({ courses, cars, promotionState }: { courses: Course[]; cars: Car[]; promotionState?:PromotionState }) {
  const primary = courses.filter(c => ["b-kategoria","b-kategoria-automata","b-gyors"].includes(courseSlug(c)));
  const remaining = courses.filter(c=>!primary.includes(c));
  const automaticAvailable = cars.some(c=>isAutomaticTransmission(c.transmission));
  return <section id="kepzesek" className="scroll-mt-24 bg-[#15203a] py-10 md:py-14">
    <div className="mx-auto max-w-7xl px-6">
      <div className="mb-7">
        <p className="text-xs font-black uppercase tracking-[.24em] text-amber-300">Árak és képzések</p>
        <h2 className="mt-2 text-3xl font-black text-white md:text-4xl">Találd meg a neked való képzést</h2>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300 md:text-base">Kezdd az alapoknál, válassz automata autót, vagy tanulj intenzívebben. Átlátható díjakkal, egyeztetett részletfizetési lehetőséggel.</p>
      </div>
      {promotionState==="active"&&<p className="mb-4 rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm font-bold text-amber-200">A január 1–31. között beiratkozóknak az árak már tartalmazzák a fizetős elméleti képzés 20%-os kedvezményét. A többi díj változatlan.</p>}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-400/40 bg-amber-400/10 p-4 sm:p-5"><div className="flex items-start gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber-400 text-slate-950"><Wallet className="h-6 w-6"/></span><div><h3 className="text-xl font-black text-amber-300">Részletfizetési lehetőség</h3><p className="mt-1 text-sm leading-6 text-slate-200">A teljes képzési díjat nem kell egyszerre befizetned. A részleteket és a fizetés ütemezését beiratkozás előtt egyeztetjük és a szerződésben rögzítjük.</p></div></div><Link href="/erdeklodes?course=installment" className="shrink-0 rounded-xl border border-amber-300/50 px-4 py-3 text-sm font-bold text-amber-300 hover:bg-amber-400 hover:text-slate-950">Részletfizetésről érdeklődöm</Link></div>
      <div className="grid gap-3 md:grid-cols-3">
        {primary.map(c=>{
          const slug=courseSlug(c), auto=slug==="b-kategoria-automata", regular=slug==="b-kategoria";
          const rate=c.price_details?.find(p=>/járműkezelési/i.test(p.label))?.value.split("×").at(-1)?.trim();
          const amount=calculateTrainingCost(c.price_details,c.price);
          return <article key={c.id} className={"rounded-2xl border p-5 flex flex-col "+(regular?"border-amber-400/65 bg-gradient-to-br from-amber-400/10 to-[#1d2a49]":"border-white/10 bg-[#1d2a49]")}>
            <div className="flex items-center justify-between gap-2"><CarFront className="h-6 w-6 text-amber-300"/><span className="text-xs font-bold text-amber-300">{regular?"Legnépszerűbb":auto&&!automaticAvailable?"Hamarosan érkezik":auto?"Automata":"Intenzív"}</span></div>
            <h3 className="mt-3 text-xl font-black text-white">{regular?"B kategória · manuális":auto?"B kategória · automata":"B gyors"}</h3>
            <p className="mt-1 text-sm text-slate-300">{regular?"Személyre szabott haladás":auto&&!automaticAvailable?"Škoda Epiq, a jármű oktatásba állítása után":auto?"Automata oktatójárművel":"Sűrűbb, egyeztetett vezetési órák"}</p>
            {rate && <p className="mt-4 text-2xl font-black text-amber-300">{rate}/óra</p>}
            <p className="mt-2 text-sm text-slate-300">Képzési díj: <strong className="text-white">{formatForints(amount)}</strong>{c.exam_fee&&<> + {c.exam_fee} vizsgadíj</>}</p>
            <Link href={"/kepzesek/"+slug} className="mt-4 inline-flex items-center justify-between rounded-xl bg-white/10 px-4 py-3 text-sm font-bold text-white hover:bg-amber-400 hover:text-slate-950">Részletek <ArrowRight className="h-4 w-4"/></Link>
          </article>
        })}
      </div>
      {remaining.length>0&&<details className="mt-4 rounded-2xl border border-white/10 bg-[#1d2a49] p-4"><summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-bold text-white">Motoros és további képzések (AM, A1, A2, A)<ChevronDown className="h-5 w-5 text-amber-300"/></summary><div className="mt-5"><CourseCards courses={remaining}/></div></details>}
      <div className="mt-7"><CourseCalculator courses={courses}/></div>
    </div>
  </section>;
}
