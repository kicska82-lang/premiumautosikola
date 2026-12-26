import { DEFAULT_HOME_COPY, type HomeCopy } from "@/lib/homepage-copy";
import Link from "next/link";
import { Wallet } from "lucide-react";
import CourseCards from "./CourseCards";
import type { Course } from "@/types/content";
import { isAutomaticTransmission } from "@/lib/car-display";
import type { Car } from "@/types/content";
import { type PromotionState, type Promotion,DEFAULT_PROMOTION,defaultJanuaryDates,promotionPeriodLabel } from "@/lib/january-promotion";

export default function Courses({ courses, cars, promotionState,promotion=DEFAULT_PROMOTION,copy=DEFAULT_HOME_COPY }: { courses: Course[]; cars: Car[]; promotionState?:PromotionState;promotion?:Promotion;copy?:HomeCopy }) {
  const automaticAvailable = cars.some(c=>isAutomaticTransmission(c.transmission));
  return <section id="kepzesek" className="scroll-mt-24 bg-[#15203a] py-10 md:py-14">
    <div className="mx-auto max-w-7xl px-6">
      <div className="mb-7">
        <p className="text-xs font-black uppercase tracking-[.24em] text-amber-300">{copy.coursesBadge}</p>
        <h2 className="mt-2 text-3xl font-black text-white md:text-4xl">{copy.coursesTitle}</h2>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300 md:text-base">{copy.coursesDescription}</p>
      </div>
      {promotionState==="active"&&<p className="mb-4 rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm font-bold text-amber-200">{defaultJanuaryDates(promotion)?"A január 1–31. között beiratkozóknak":promotionPeriodLabel(promotion)+" közötti beiratkozás esetén"} az árak már tartalmazzák a fizetős elméleti képzés {promotion.percent}%-os kedvezményét. A többi díj változatlan.</p>}
      <CourseCards courses={courses} automaticAvailable={automaticAvailable}/>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-400/40 bg-amber-400/10 p-4 sm:p-5"><div className="flex items-start gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber-400 text-slate-950"><Wallet className="h-6 w-6"/></span><div><h3 className="text-xl font-black text-amber-300">{copy.paymentTitle}</h3><p className="mt-1 text-sm leading-6 text-slate-200">{copy.paymentDescription}</p></div></div><Link href="/erdeklodes?course=installment" className="shrink-0 rounded-xl border border-amber-300/50 px-4 py-3 text-sm font-bold text-amber-300 hover:bg-amber-400 hover:text-slate-950">{copy.paymentButton}</Link></div>
    </div>
  </section>;
}
