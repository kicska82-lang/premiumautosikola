"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";

const storageKey = "premium-autosiskola-privacy-notice-v1";
const subscribe = () => () => undefined;
const getServerSnapshot = () => false;

export default function PrivacyNotice() {
  const [dismissed, setDismissed] = useState(false);
  const accepted = useSyncExternalStore(subscribe, () => window.localStorage.getItem(storageKey) === "accepted", getServerSnapshot);
  function accept() { window.localStorage.setItem(storageKey, "accepted"); setDismissed(true); }
  if (accepted || dismissed) return null;
  return <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[100] p-2 sm:p-4" role="presentation"><section aria-labelledby="privacy-notice-title" className="pointer-events-auto mx-auto flex w-full max-w-4xl items-center gap-3 rounded-xl border border-white/15 bg-[#0c1428] p-3 shadow-2xl sm:gap-5 sm:p-4" role="region"><div className="flex-1"><h2 id="privacy-notice-title" className="font-black text-white">Adatkezelési tájékoztató</h2><p className="mt-2 text-sm leading-6 text-slate-200">Az adatkezelésről itt tájékozódhatsz. A jelentkezéshez külön nyilatkozat szükséges.</p><div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm"><Link href="/adatkezeles" className="font-bold text-amber-300 underline underline-offset-4">Adatkezelési tájékoztató</Link><Link href="/altalanos-szerzodesi-feltetelek" className="font-bold text-amber-300 underline underline-offset-4">ÁSZF</Link></div></div><button type="button" onClick={accept} className="shrink-0 rounded-xl bg-amber-400 px-3 py-2.5 font-black text-slate-950 transition hover:bg-amber-300 sm:mt-0 sm:w-auto">Rendben</button></section></div>;
}
