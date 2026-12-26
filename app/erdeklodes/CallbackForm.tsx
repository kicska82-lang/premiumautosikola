"use client";
import { useState,useTransition } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, PhoneCall } from "lucide-react";
import { submitCallback } from "./actions";
const cls="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-950 outline-none focus:ring-2 focus:ring-amber-400";
const special=[{id:"kreta",title:"KRÉTA eJogsi – gyakorlati képzés"},{id:"transfer",title:"Átjelentkezés másik autósiskolából"},{id:"installment",title:"Részletfizetési lehetőség"},{id:"undecided",title:"Még nem döntöttem"}];
export default function CallbackForm({courses,initialCourse}:{courses:{id:string,title:string}[],initialCourse?:string}){
  const options=[...courses.filter(c=>!c.id.startsWith("offline-")),...special];
  const [selected,setSelected]=useState(options.some(c=>c.id===initialCourse)?initialCourse!:"undecided");
  const [pending,startTransition]=useTransition();
  const [message,setMessage]=useState("");
  const [success,setSuccess]=useState(false);
  if(success)return <div role="status" className="rounded-3xl border border-emerald-400/40 bg-emerald-400/10 p-6"><CheckCircle2 className="h-10 w-10 text-emerald-300"/><h2 className="mt-4 text-2xl font-black">Megkaptuk a visszahíváskérésed!</h2><p className="mt-3 leading-7 text-slate-200">Felvesszük veled a kapcsolatot a megadott telefonszámon. Ez még nem beiratkozás és nem jár fizetési kötelezettséggel.</p><Link href="/" className="mt-5 inline-block font-bold text-amber-300 underline">Vissza a főoldalra</Link></div>;
  return <form className="space-y-5 rounded-3xl border border-amber-400/30 bg-[#1d2a49] p-5 md:p-8" action={formData=>startTransition(async()=>{setMessage("");try{const result=await submitCallback(formData);if(result.ok)setSuccess(true);else setMessage(result.message??"Sikertelen mentés.");}catch{setMessage("A visszahíváskérés nem sikerült. Próbáld újra, vagy hívj minket.");}})}>
    <label className="block text-sm font-bold">Neved<input name="name" className={cls} autoComplete="name" minLength={2} maxLength={100} required placeholder="Vezeték- és keresztnév"/></label>
    <label className="block text-sm font-bold">Telefonszámod<input name="phone" type="tel" className={cls} autoComplete="tel" minLength={7} maxLength={25} required placeholder="+36 …"/></label>
    <label className="block text-sm font-bold">Melyik képzés érdekel?<select name="course" value={selected} onChange={e=>setSelected(e.target.value)} className={cls}>{options.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></label>
    <input name="honeypot" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true"/>
    <label className="flex items-start gap-3 text-sm leading-6 text-slate-200"><input name="privacy_consent" type="checkbox" required className="mt-1 h-5 w-5 shrink-0 accent-amber-400"/><span>Megismertem az <Link href="/adatkezeles" target="_blank" rel="noreferrer" className="text-amber-300 underline">adatkezelési tájékoztatót</Link>, és kérem, hogy az autósiskola a megadott telefonszámon keressen meg az érdeklődésem miatt.</span></label>
    <button disabled={pending} className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 p-4 font-black text-slate-950 disabled:opacity-60"><PhoneCall className="h-5 w-5"/>{pending?"Küldés…":"Visszahívást kérek"}</button>
    <Link href={"/online-jelentkezes"+(courses.some(c=>c.id===selected&&!c.id.startsWith("offline-"))?"?course="+encodeURIComponent(selected):"")} className="block text-center text-sm font-bold text-amber-300 underline underline-offset-4">Már döntöttem, beiratkozom <ArrowRight className="inline h-4 w-4"/></Link>
    {message&&<p role="alert" className="rounded-xl bg-red-950/40 p-3 text-sm text-red-200">{message}</p>}
  </form>;
}
