import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStudentDetail } from "../data";
import { formatLessonDate } from "../metrics";
import ProgressBars from "../ProgressBars";

export const dynamic = "force-dynamic";
export const metadata = { title: "Tanulói vezetési karton – Prémium Autósiskola" };
const UUID_RE = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;

export default async function StudentDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ teszt?: string; oldal?: string }> }) {
  await requireAdmin();
  const [{ id }, search] = await Promise.all([params, searchParams]);
  if (!UUID_RE.test(id)) notFound();
  const test = search.teszt === "1";
  const pageNumber = Number(search.oldal ?? "1");
  const requestedPage = Number.isSafeInteger(pageNumber) && pageNumber > 0 ? pageNumber : 1;
  const backHref = "/admin/tanulok" + (test ? "?teszt=1" : "");
  let result: Awaited<ReturnType<typeof getStudentDetail>> | undefined;
  try {
    result = await getStudentDetail(createAdminClient(), id, test, requestedPage);
  } catch {
    return <div className="mx-auto max-w-5xl space-y-4"><Link href={backHref} className="text-sm font-bold text-amber-800">← Vissza a tanulókhoz</Link><p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">Nem sikerült betölteni a vezetési kartont. Próbáld újra később.</p></div>;
  }
  if (!result) notFound();
  const { student, lessons, total, page, perPage, instructorNames } = result;
  const pageCount = Math.max(1, Math.ceil(total / perPage));
  const pageHref = (next: number) => "/admin/tanulok/" + id + "?oldal=" + next + (test ? "&teszt=1" : "");
  return <div className="mx-auto min-w-0 max-w-5xl space-y-6">
    <Link href={backHref} className="inline-flex text-sm font-bold text-amber-800 hover:underline">← Vissza a tanulókhoz</Link>
    <header className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
      <div className="flex flex-wrap gap-2">
        {student.isTest ? <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-black text-amber-800">TESZTFIÓK</span> : <span className={"rounded-full px-3 py-1 text-xs font-black " + (student.contractStatus === "active" ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600")}>{student.contractStatus === "active" ? "Aktív szerződés" : "Megszüntetett szerződés"}</span>}
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">{student.category ? student.category + " kategória" : "Nincs megadott kategória"}</span>
        {student.plan && <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">{student.plan === "intensive" ? "Intenzív" : "Normál"}</span>}
      </div>
      <h1 className="mt-3 break-words text-3xl font-black text-[#101b35]">{student.name}</h1>
      <p className="mt-2 text-sm text-slate-600">Szerződés: {student.contractNumber ?? "nincs (tesztfiók)"}</p>
      <p className="mt-1 break-words text-sm text-slate-600">Hozzárendelt oktató: <strong>{student.instructorNames.join(", ") || "Nincs hozzárendelve"}</strong></p>
      <p className="mt-1 text-sm text-slate-600">{!student.profileId ? "Nincs mobilfiók" : student.isActive && student.premiumActive ? "Kartonhozzáférés aktív" : "Kartonhozzáférés szünetel / fiók inaktív"}</p>
    </header>
    {student.isTest && <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"><strong>Tesztadatok:</strong> Ezen a fiókon a rögzített órák sem számítanak valós tanulói teljesítésnek.</p>}
    <section className="rounded-2xl bg-[#101b35] p-5 text-white sm:p-7">
      <p className="text-xs font-bold uppercase tracking-wider text-amber-300">Nem szimulált, rögzített órák</p>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {[["tanóra", student.progress.hours],["km", student.progress.km],["alkalom",student.progress.sessions]].map(([label, value]) => <div key={label} className="rounded-xl bg-white/10 p-3"><strong className="block text-2xl font-black">{value}</strong><span className="text-xs text-slate-300">{label}</span></div>)}
      </div>
      <div className="mt-4 rounded-xl bg-white p-4"><ProgressBars progress={student.progress} category={student.category}/></div>
      <p className="mt-3 text-xs leading-5 text-slate-300">A kilométeradat a kezdő és a záró kilométeróra-állás különbsége. A mutatók nem igazolják önmagukban a vizsgára bocsátás feltételeinek teljesítését.</p>
    </section>
    <section className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="text-lg font-black text-[#101b35]">Óratípusonkénti bontás</h2>
      {Object.keys(student.progress.byType).length ? <div className="mt-4 grid gap-3 sm:grid-cols-2">{Object.entries(student.progress.byType).map(([type, value])=><div key={type} className="rounded-xl border border-slate-200 bg-slate-50 p-4"><p className="font-bold text-slate-800">{type}</p><p className="mt-2 text-sm text-slate-600">{value.hours} tanóra · {value.km} km · {value.sessions} alkalom</p></div>)}</div> : <p className="mt-3 text-sm text-slate-500">Még nincs nem szimulált óra rögzítve.</p>}
    </section>
    <section className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-2"><h2 className="text-xl font-black text-[#101b35]">Digitális vezetési karton</h2><p className="text-sm text-slate-500">{total} bejegyzés (szimulációval együtt)</p></div>
      {!lessons.length && <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">{student.profileId ? "Még nincs vezetési óra rögzítve." : "A tanulóhoz még nem tartozik portálfiók. A fiók az adminfelületen hozható létre."}</div>}
      {lessons.map((lesson) => <article key={lesson.id} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><p className="text-xs font-medium text-slate-500">{formatLessonDate(lesson.started_at, true)} – {formatLessonDate(lesson.ended_at, true)}</p><h3 className="mt-1 text-lg font-black text-[#101b35]">{lesson.lesson_type}</h3><p className="mt-1 text-sm text-slate-600">Oktató: {instructorNames.get(lesson.instructor_user_id) ?? "Ismeretlen oktató"}</p></div>
          {lesson.is_simulated ? <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">Szimuláció – nem számít bele</span> : <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">Rögzített</span>}
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          <div className="rounded-xl bg-slate-50 p-3"><p className="text-xs text-slate-500">Tanóra</p><strong className="text-[#101b35]">{lesson.lesson_hours}</strong></div>
          <div className="rounded-xl bg-slate-50 p-3"><p className="text-xs text-slate-500">Kilométer</p><strong className="text-[#101b35]">{Math.max(0, lesson.end_odometer - lesson.start_odometer)} km</strong><p className="text-[11px] text-slate-500">{lesson.start_odometer} → {lesson.end_odometer}</p></div>
          <div className="rounded-xl bg-slate-50 p-3"><p className="text-xs text-slate-500">Rögzítés időtartama</p><strong className="text-[#101b35]">{Math.floor(lesson.duration_seconds / 60)} perc</strong></div>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <div className="min-w-0 rounded-xl border border-slate-200 p-3"><p className="text-xs font-bold text-slate-600">Oktatói visszajelzés</p><p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-800">{lesson.instructor_notes || "Nincs megadva."}</p></div>
          <div className="min-w-0 rounded-xl border border-slate-200 p-3"><p className="text-xs font-bold text-slate-600">Házi feladat</p><p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-800">{lesson.homework || "Nincs megadva."}</p></div>
        </div>
      </article>)}
      {pageCount > 1 && <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">{page > 1 ? <Link href={pageHref(page - 1)} className="rounded-xl border bg-white px-4 py-2 font-bold">Előző</Link> : <span />}<span>{page} / {pageCount}. oldal</span>{page < pageCount ? <Link href={pageHref(page + 1)} className="rounded-xl border bg-white px-4 py-2 font-bold">Következő</Link> : <span />}</div>}
    </section>
    <p className="text-xs leading-5 text-slate-500">Ez az iskolavezetői nézet csak megtekintésre szolgál. A térképes GPS-útvonalat nem tölti be; a vezetési karton adatai az oktatói felületen rögzülnek.</p>
  </div>;
}
