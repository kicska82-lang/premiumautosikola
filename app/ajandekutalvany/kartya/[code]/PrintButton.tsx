"use client";

export default function PrintButton() {
  return <button type="button" onClick={() => window.print()} className="rounded-xl bg-amber-400 px-5 py-3 font-black text-slate-950 hover:bg-amber-300">Nyomtatás / Mentés PDF-ként</button>;
}
