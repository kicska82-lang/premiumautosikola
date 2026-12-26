"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { enableEnrolledStudentAccess } from "./actions";

export default function EnrolledStudentsAccess({ pendingCount }: { pendingCount: number }) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const router = useRouter();
  return <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-950">
    <h2 className="font-bold">Tanulói hozzáférés a képzés részeként</h2>
    <p className="mt-2 text-sm">Az új, aktív szerződéshez rendelt tanuló fiókja automatikusan aktív kartonnal jön létre.</p>
    {pendingCount > 0 ? <><p className="mt-2 text-sm">Korábban létrehozott, jelenleg aktív szerződéses, még nem aktivált fiók: <strong>{pendingCount}</strong>.</p>
      <button type="button" disabled={pending} className="mt-3 rounded-xl bg-emerald-800 px-4 py-2 text-sm font-bold text-white disabled:opacity-50" onClick={() => {
        if (!window.confirm("Aktiválod minden aktív szerződéses, aktív tanulói fiók képzéshez tartozó kartonhozzáférését? A tesztfiókok és az inaktív szerződések nem érintettek.")) return;
        startTransition(async () => { try { const result = await enableEnrolledStudentAccess(); setMessage(`${result.count} tanulói hozzáférés aktiválva.`); router.refresh(); } catch (error) { setMessage(error instanceof Error ? error.message : "Az aktiválás nem sikerült."); } });
      }}>{pending ? "Aktiválás…" : "Aktív szerződéses tanulók hozzáférésének aktiválása"}</button></> : <p className="mt-2 text-sm">Nincs aktiválásra váró, meglévő aktív szerződéses fiók.</p>}
    {message && <p role="status" className="mt-3 text-sm font-semibold">{message}</p>}
  </section>;
}
