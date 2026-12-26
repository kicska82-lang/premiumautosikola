import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import {getPublicContent} from "@/lib/content";
import { Phone, ShieldCheck } from "lucide-react";
import CallbackForm from "./CallbackForm";
export const metadata={title:"Érdeklődés – visszahíváskérés"};
export default async function Page({searchParams}:{searchParams:Promise<{course?:string}>}){
  const [content,{course}]=await Promise.all([getPublicContent(),searchParams]);
  return <><Header/><main className="min-h-screen bg-[#15203a] px-6 pb-12 pt-28 text-white md:pt-40"><div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1fr_.85fr]"><div><p className="text-xs font-black uppercase tracking-[.24em] text-amber-300">Kötelezettségmentes érdeklődés</p><h1 className="mt-3 text-4xl font-black leading-tight md:text-5xl">Beszéljük meg, hogyan indulj el!</h1><p className="mt-3 max-w-xl text-base leading-7 md:text-lg text-slate-200">Adj meg három adatot, és visszahívunk. Segítünk az árakkal, időpontokkal és a következő lépésekkel kapcsolatban. Ez még nem beiratkozás.</p><p className="mt-5 flex items-center gap-3 text-sm font-bold text-amber-300"><ShieldCheck className="h-5 w-5"/>Nem kérünk okmányokat vagy fizetési adatokat.</p><div className="mt-5 hidden lg:block"><a href="tel:+36302352597" className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-3 font-bold"><Phone className="h-4 w-4"/>+36 30 235 2597</a></div></div><CallbackForm courses={content.courses.map(({id,title})=>({id,title}))} initialCourse={course}/><a href="tel:+36302352597" className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 px-4 py-3 font-bold lg:hidden"><Phone className="h-4 w-4"/>Inkább telefonálok: +36 30 235 2597</a></div></main><Footer settings={content.settings}/></>;
}
