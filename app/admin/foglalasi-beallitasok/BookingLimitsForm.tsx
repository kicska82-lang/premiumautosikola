"use client";

import { useState } from "react";
import { CalendarClock, Clock3, Save } from "lucide-react";
import { type BookingLimits, type BookingPlan } from "@/lib/booking-limits";
import { saveBookingLimits } from "./actions";

type Draft = Record<BookingPlan, { hours: string; sessions: string }>;
function asDraft(limits: BookingLimits): Draft {
  return { standard: { hours: String(limits.standard.hours), sessions: String(limits.standard.sessions) }, intensive: { hours: String(limits.intensive.hours), sessions: String(limits.intensive.sessions) } };
}
const plans = [{ id: "standard", name: "Normál képzés", description: "Rendszeres vezetési ütem" }, { id: "intensive", name: "Intenzív képzés", description: "Sűrített vezetési ütem" }] as const;

export default function BookingLimitsForm({ initial }: { initial: BookingLimits }) {
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState<Draft>(() => asDraft(initial));
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const dirty = plans.some(({ id }) => draft[id].hours !== String(saved[id].hours) || draft[id].sessions !== String(saved[id].sessions));
  const update = (id: BookingPlan, field: "hours" | "sessions", value: string) => {
    setFeedback(null);
    setDraft(old => ({ ...old, [id]: { ...old[id], [field]: value } }));
  };
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!dirty || busy) return;
    setBusy(true);setFeedback(null);
    try {
      const result = await saveBookingLimits({ standard: { hours: Number(draft.standard.hours), sessions: Number(draft.standard.sessions) }, intensive: { hours: Number(draft.intensive.hours), sessions: Number(draft.intensive.sessions) } });
      if (result.limits) {
        setSaved(result.limits);setDraft(asDraft(result.limits));
        setFeedback({ ok: true, message: "A heti foglalási keret mindkét képzéshez sikeresen módosult." });
      } else setFeedback({ ok: false, message: result.error });
    } catch { setFeedback({ ok: false, message: "A beállítások mentése sikertelen. Próbáld meg újra." }); }
    finally { setBusy(false); }
  }
  return <form className="space-y-5" onSubmit={submit}>
    <div className="grid gap-4 md:grid-cols-2">{plans.map(({ id, name, description }) => <fieldset key={id} disabled={busy} className="min-w-0 space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <legend className="sr-only">{name}</legend>
      <div className="flex items-center gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-800"><CalendarClock size={23}/></span><div><h2 className="text-lg font-bold text-slate-900">{name}</h2><p className="text-sm text-slate-500">{description}</p></div></div>
      <div className="grid grid-cols-2 gap-3">
        <label className="block min-w-0 text-sm font-semibold text-slate-700">Tanóra / hét<input required type="number" min="1" max="28" step="1" value={draft[id].hours} onChange={event => update(id, "hours", event.target.value)} className="mt-2 w-full min-w-0 rounded-xl border border-slate-300 px-3 py-3 text-xl font-black text-slate-900 focus:border-amber-500 focus:outline-none"/></label>
        <label className="block min-w-0 text-sm font-semibold text-slate-700">Alkalom / hét<input required type="number" min="1" max="28" step="1" value={draft[id].sessions} onChange={event => update(id, "sessions", event.target.value)} className="mt-2 w-full min-w-0 rounded-xl border border-slate-300 px-3 py-3 text-xl font-black text-slate-900 focus:border-amber-500 focus:outline-none"/></label>
      </div>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl bg-slate-50 p-3 text-xs text-slate-600"><Clock3 size={15}/><span>Jelenlegi keret:</span><strong>{saved[id].hours} tanóra · {saved[id].sessions} alkalom</strong></div>
    </fieldset>)}</div>
    {feedback && <p role={feedback.ok ? "status" : "alert"} className={"rounded-xl border p-4 text-sm font-semibold " + (feedback.ok ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-red-200 bg-red-50 text-red-900")}>{feedback.message}</p>}
    <div className="flex flex-wrap items-center gap-3"><button type="submit" disabled={busy || !dirty} className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white disabled:opacity-40"><Save size={17}/>{busy ? "Mentés…" : "Beállítások mentése"}</button><button type="button" disabled={busy || !dirty} onClick={() => { setDraft(asDraft(saved));setFeedback(null); }} className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-slate-700 disabled:opacity-40">Visszaállítás</button></div>
  </form>;
}
