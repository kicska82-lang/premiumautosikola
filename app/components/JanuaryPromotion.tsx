import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { DEFAULT_PROMOTION, type Promotion, type PromotionState, promotionEnrollmentLabel,promotionPeriodLabel,defaultJanuaryDates } from "@/lib/january-promotion";
import { formatForints } from "@/lib/course-price";
export default function JanuaryPromotion({state,promotion=DEFAULT_PROMOTION,example=40000}:{state:PromotionState;promotion?:Promotion;example?:number|null}){
  if(state==="ended") return null;
  const title=!defaultJanuaryDates(promotion)&&promotion.title===DEFAULT_PROMOTION.title?"Elméleti képzési akció":promotion.title;
  const exampleDiscount=example===null?null:example-Math.round(example*promotion.percent/100);
  return <section aria-label={title} className="bg-[#15203a] px-6 pt-5 text-white"><div className="mx-auto flex max-w-[1232px] flex-col items-start justify-between gap-4 rounded-2xl border border-amber-400/40 bg-gradient-to-br from-amber-400/15 to-[#1d2a49] p-5 md:flex-row md:items-center md:px-7">
    <div className="flex items-start gap-4"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-amber-400 text-slate-950"><Sparkles className="h-6 w-6"/></span><div><p className="text-xs font-black uppercase tracking-[.18em] text-amber-300">{state==="upcoming"?"Hamarosan · "+title.toLocaleLowerCase("hu-HU"):title} · {promotionPeriodLabel(promotion)}</p><h2 className="mt-1 text-2xl font-black"><span className="text-amber-300">{promotion.percent}% kedvezmény</span> minden fizetős elméleti képzésre</h2><p className="mt-2 text-sm leading-6 text-slate-200">{promotionEnrollmentLabel(promotion)} {example!==null&&exampleDiscount!==null&&<>Például <del className="text-slate-400">{formatForints(example)}</del> helyett <strong className="text-amber-300">{formatForints(exampleDiscount)}</strong> az elméleti díj. </>}A gyakorlati és vizsgadíjak változatlanok.</p>{promotion.extra&&<p className="mt-2 text-sm leading-6 text-slate-200">{promotion.extra}</p>}</div></div>
    <Link href="/erdeklodes" className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-black text-slate-950 hover:bg-amber-300">{promotion.button} <ArrowRight className="h-4 w-4"/></Link>
  </div></section>;
}
