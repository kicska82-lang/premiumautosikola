import Link from "next/link";
import type { Testimonial } from "@/types/content";

// Only reviews with a real, explicitly linked public source are eligible.
const sourceUrl=(source:string)=>{try{const u=new URL(source);return u.protocol==="https:"?u.href:null}catch{return null}};
export default function Testimonials({testimonials}:{testimonials:Testimonial[]}){
  const verified=testimonials.filter(r=>sourceUrl(r.source) && r.rating>=1 && r.rating<=5);
  return <section id="velemenyek" className="scroll-mt-28 bg-[#1a2744] py-10 text-white"><div className="mx-auto max-w-7xl px-6"><p className="text-xs font-black uppercase tracking-[.24em] text-amber-300">Bizalom és átláthatóság</p><h2 className="mt-2 text-3xl font-black">{verified.length?"Tanulóink véleménye":"Ismerj meg minket személyesen!"}</h2>{verified.length?<div className="mt-5 grid gap-4 md:grid-cols-3">{verified.map(r=><article key={r.id} className="rounded-2xl border border-white/10 bg-[#15203a] p-5"><p className="text-amber-300">{"★".repeat(r.rating)}</p><p className="mt-3 text-sm leading-6 text-slate-200">„{r.text}”</p><p className="mt-4 font-bold">{r.name}</p><a href={sourceUrl(r.source)!} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs text-amber-300 underline">Eredeti vélemény megtekintése</a></article>)}</div>:<p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">Az oktatóink, a valós képzési díjak és a képzés részletei alapján dönthetsz. Szívesen válaszolunk a kérdéseidre.</p>}<Link className="mt-5 inline-flex rounded-xl border border-amber-300/50 px-4 py-3 text-sm font-bold text-amber-300 hover:bg-amber-400 hover:text-slate-950" href="/kepzesi-mutatok">Képzési mutatók és hivatalos tájékoztatás</Link></div></section>;
}
