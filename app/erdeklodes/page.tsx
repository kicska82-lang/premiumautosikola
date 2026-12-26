import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import {getPublicContent} from "@/lib/content";
import Link from "next/link";
import { ArrowRight, Phone, ShieldCheck } from "lucide-react";
import CallbackForm from "./CallbackForm";
export const metadata={title:"Érdeklődés – visszahíváskérés"};
export default async function Page({searchParams}:{searchParams:Promise<{course?:string}>}){
  const [content,{course}]=await Promise.all([getPublicContent(),searchParams]);
  const selectedCourse=content.courses.some(c=>c.id===course)?course:undefined;
  return <><Header/><main className="min-h-screen bg-[#15203a] px-6 pb-12 pt-28 text-white md:pt-40"><div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1fr_.85fr]"><div><p className="text-xs font-black uppercase tracking-[.24em] text-amber-300">Kötelezettségmentes érdeklődés</p><h1 className="mt-3 text-4xl font-black leading-tight md:text-5xl">Beszéljük meg, hogyan indulj el!</h1><p className="mt-4 max-w-xl text-lg leading-8 text-slate-200">Még nem kell beiratkoznod. Add meg a neved, a telefonszámod és a választott képzést. Segítünk az árakkal, időpontokkal és a következő lépésekkel kapcsolatban.</p><p className="mt-5 flex items-center gap-3 text-sm font-bold text-amber-300"><ShieldCheck className="h-5 w-5"/>Nem kérünk okmányokat vagy fizetési adatokat.</p><div className="mt-7 space-y-3"><a href="tel:+36302352597" className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-3 font-bold"><Phone className="h-4 w-4"/>+36 30 235 2597</a><p className="text-sm text-slate-300">Már döntöttél?</p><Link href={"/jelentkezes"+(selectedCourse?"?course="+encodeURIComponent(selectedCourse):"")} className="inline-flex items-center gap-2 font-bold text-amber-300 underline underline-offset-4">Teljes online jelentkezés <ArrowRight className="h-4 w-4"/></Link></div></div><CallbackForm courses={content.courses.map(({id,title})=>({id,title}))} initialCourse={course}/></div></main><Footer settings={content.settings}/></>;
}
