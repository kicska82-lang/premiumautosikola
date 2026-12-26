import { requireAdmin } from "@/lib/auth";
import { parseBookingLimits } from "@/lib/booking-limits";
import BookingLimitsForm from "./BookingLimitsForm";

export const dynamic = "force-dynamic";

export default async function BookingSettingsPage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.rpc("booking_admin_limits");
  const limits = parseBookingLimits(data);
  return <div className="mx-auto max-w-5xl space-y-6">
    <header><p className="text-xs font-bold uppercase tracking-[.18em] text-amber-700">Iskolavezetői központ · időpontfoglalás</p><h1 className="mt-1 text-3xl font-bold text-slate-900">Foglalási beállítások</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">A normál és intenzív képzés heti foglalási kerete központilag módosítható. A változtatás az adott képzési típushoz rendelt minden tanulóra érvényes.</p></header>
    {!error && limits ? <BookingLimitsForm initial={limits}/> : <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-900">A foglalási beállítások nem tölthetők be. A mentéshez előbb telepíteni kell az adatbázis-frissítést, vagy ellenőrizni az adatbázis-kapcsolatot. Frissítsd az oldalt.</p>}
    <aside className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-950"><h2 className="font-bold">A heti keretek működése</h2><ul className="mt-2 list-disc space-y-1 pl-5"><li>A foglalási hét hétfőtől vasárnapig tart, budapesti idő szerint. Mindkét felső határ egyidejűleg érvényes.</li><li>Egy időpont 1–2 tanóra lehet (egy tanóra 50 perc); a jóváhagyási és módosítási folyamat változatlan.</li><li>A jóváhagyott, valamint a jövőbeli függő és felajánlott foglalások is beleszámítanak a keretbe.</li><li>Nem menthető olyan csökkentés, amely miatt a jelenlegi vagy valamelyik jövőbeli hét már meglévő foglalásai túllépnék az új határt. A foglalások nem törlődnek és nem módosulnak automatikusan.</li><li>A kiválasztott heti ütemezés és a tanulói fiók a Mobilalkalmazás-fiókok menüpontban állítható.</li></ul></aside>
  </div>;
}
