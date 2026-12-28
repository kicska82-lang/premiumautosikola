"use client";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { consentKey, consentEvent, sessionKey } from "@/lib/analytics";
const subscribe=(change:()=>void)=>{window.addEventListener(consentEvent,change);window.addEventListener("storage",change);return()=>{window.removeEventListener(consentEvent,change);window.removeEventListener("storage",change);};};
function snapshot(){try{return window.localStorage.getItem(consentKey)??"";}catch{return "";}}
const serverSnapshot=()=> "";
export function useAnalyticsConsent(){return useSyncExternalStore(subscribe,snapshot,serverSnapshot);}
export function PrivacyPreferences(){return <button type="button" className="ml-3 underline underline-offset-2 hover:text-amber-300" onClick={()=>window.dispatchEvent(new Event("premium-open-privacy"))}>Adatvédelmi beállítások</button>;}
export default function PrivacyNotice() {
 const path=usePathname();
 const current=useAnalyticsConsent();
 const [forced,setForced]=useState(false);
 const [choice,setChoice]=useState("");
 // Observe the footer button without adding a permanent floating control.
 useEffect(()=>{const handler=()=>setForced(true);window.addEventListener("premium-open-privacy",handler);return()=>window.removeEventListener("premium-open-privacy",handler);},[]);
 if(path.startsWith("/admin")||path.startsWith("/tanuloi-felulet")||path.startsWith("/mobilapp-prototipus"))return null;
 function save(value:"accepted"|"declined"){
  try{window.localStorage.setItem(consentKey,value);if(value==="declined")window.sessionStorage.removeItem(sessionKey);}catch{}
  setChoice(value);setForced(false);window.dispatchEvent(new Event(consentEvent));
 }
 if(!forced&&(current||choice))return null;
 return <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[100] p-2 sm:p-4"><section aria-labelledby="privacy-notice-title" className="pointer-events-auto mx-auto flex max-w-4xl flex-col gap-3 rounded-xl border border-white/15 bg-[#0c1428] p-4 shadow-2xl sm:flex-row sm:items-center"><div className="flex-1"><h2 id="privacy-notice-title" className="font-black text-white">Adatvédelmi beállítások</h2><p className="mt-2 text-sm leading-6 text-slate-200">A honlap működéséhez szükséges beállításokon túl önkéntesen engedélyezheted a saját látogatottságmérést. A képzéshez és a jelentkezéshez nem szükséges.</p><div className="mt-2 flex flex-wrap gap-4 text-sm"><Link href="/adatkezeles" className="font-bold text-amber-300 underline">Adatkezelési tájékoztató</Link><Link href="/altalanos-szerzodesi-feltetelek" className="font-bold text-amber-300 underline">ÁSZF</Link></div></div><div className="flex flex-col gap-2 sm:shrink-0"><button type="button" onClick={()=>save("declined")} className="rounded-xl border border-amber-400 px-4 py-2.5 font-bold text-amber-300">Csak a szükségesek</button><button type="button" onClick={()=>save("accepted")} className="rounded-xl bg-amber-400 px-4 py-2.5 font-black text-slate-950">Statisztika engedélyezése</button></div></section></div>;
}
