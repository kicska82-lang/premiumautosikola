import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { type PromotionState } from "@/lib/january-promotion";
export default function JanuaryPromotion({state}:{state:PromotionState}){
  if(state==="ended") return null;
  return <section aria-label="Januári nyitási akció" className="bg-[#15203a] px-6 pt-5 text-white"><div className="mx-auto flex max-w-[1232px] flex-col items-start justify-between gap-4 rounded-2xl border border-amber-400/40 bg-gradient-to-br from-amber-400/15 to-[#1d2a49] p-5 md:flex-row md:items-center md:px-7">
    <div className="flex items-start gap-4"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-amber-400 text-slate-950"><Sparkles className="h-6 w-6"/></span><div><p className="text-xs font-black uppercase tracking-[.18em] text-amber-300">{state==="upcoming"?"Hamarosan · januári nyitási akció":"Januári nyitási akció"} · 2027. január 1–31.</p><h2 className="mt-1 text-2xl font-black"><span className="text-amber-300">20% kedvezmény</span> minden fizetős elméleti képzésre</h2><p className="mt-2 text-sm leading-6 text-slate-200">A januárban beiratkozóknak. Például <del className="text-slate-400">40 000 Ft</del> helyett <strong className="text-amber-300">32 000 Ft</strong> az elméleti díj. A gyakorlati és vizsgadíjak változatlanok.</p></div></div>
    <Link href="/erdeklodes" className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-black text-slate-950 hover:bg-amber-300">Érdeklődöm az akcióról <ArrowRight className="h-4 w-4"/></Link>
  </div></section>;
}
