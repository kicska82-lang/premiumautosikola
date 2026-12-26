"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpenCheck, CarFront, Users } from "lucide-react";
import { CATEGORY_OPTIONS, formatLessonDate, normalizeSearch, type StudentOverview } from "./metrics";
import ProgressBars from "./ProgressBars";

const PAGE_SIZE = 24;
const selectClass = "mt-1 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-amber-500 focus:outline-none";
const numbers = new Intl.NumberFormat("hu-HU");

function StudentCard({ student }: { student: StudentOverview }) {
  const hasAccess = student.isActive && student.premiumActive;
  return <article className="grid min-w-0 gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
    <div className="min-w-0">
      <div className="flex flex-wrap gap-2">
        {student.isTest ? <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-800">TESZT</span> : <span className={"rounded-full px-2.5 py-1 text-[11px] font-bold " + (student.contractStatus === "active" ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600")}>{student.contractStatus === "active" ? "Aktív szerződés" : "Megszüntetett szerződés"}</span>}
        {student.category && <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700">{student.category} kategória</span>}
        {student.plan && <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700">{student.plan === "intensive" ? "Intenzív" : "Normál"}</span>}
      </div>
      <h3 className="mt-3 break-words text-lg font-black text-[#101b35]">{student.name}</h3>
      <p className="mt-1 text-xs text-slate-500">Szerződés: {student.contractNumber ?? "nincs (tesztfiók)"}</p>
      <p className="mt-2 break-words text-sm text-slate-700"><span className="font-bold">Oktató:</span> {student.instructorNames.length ? student.instructorNames.join(", ") : "Nincs hozzárendelve"}</p>
      <p className={"mt-2 text-xs font-semibold " + (hasAccess ? "text-emerald-700" : "text-slate-500")}>{!student.profileId ? "Nincs tanulói portálfiók" : hasAccess ? "Karton aktív" : "Karton szünetel / fiók inaktív"}</p>
    </div>
    <div>
      <div className="grid grid-cols-3 gap-1">
        <div><p className="text-xl font-black text-[#101b35]">{numbers.format(student.progress.hours)}</p><p className="text-xs text-slate-500">tanóra</p></div>
        <div><p className="text-xl font-black text-[#101b35]">{numbers.format(student.progress.km)}</p><p className="text-xs text-slate-500">km</p></div>
        <div><p className="text-xl font-black text-[#101b35]">{numbers.format(student.progress.sessions)}</p><p className="text-xs text-slate-500">alkalom</p></div>
      </div>
      <div className="mt-4"><ProgressBars progress={student.progress} category={student.category} /></div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[11px] text-slate-500">Utolsó óra: {formatLessonDate(student.progress.lastLesson)}</p>
        <Link href={"/admin/tanulok/" + student.key + (student.isTest ? "?teszt=1" : "")} className="inline-flex items-center gap-2 rounded-xl bg-[#101b35] px-3 py-2 text-xs font-bold text-white transition hover:bg-slate-700">Vezetési karton <ArrowRight className="h-4 w-4" /></Link>
      </div>
    </div>
  </article>;
}

export default function StudentList({ students, instructors, includeTest }: { students: StudentOverview[]; instructors: { id: string; name: string }[]; includeTest: boolean }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [instructor, setInstructor] = useState("all");
  const [status, setStatus] = useState("active");
  const [plan, setPlan] = useState("all");
  const [page, setPage] = useState(1);
  const realActive = students.filter((student) => !student.isTest && student.contractStatus === "active");
  const terms = normalizeSearch(query).split(/\s+/).filter(Boolean);
  const filtered = students.filter((student) => {
    if (status === "active" && student.contractStatus !== "active" && !student.isTest) return false;
    if (status === "cancelled" && student.contractStatus !== "cancelled") return false;
    if (status === "no-account" && student.profileId) return false;
    if (status === "suspended" && !(student.profileId && (!student.isActive || !student.premiumActive))) return false;
    if (category !== "all" && student.category !== category) return false;
    if (instructor === "unassigned" && student.instructorIds.length) return false;
    if (instructor !== "all" && instructor !== "unassigned" && !student.instructorIds.includes(instructor)) return false;
    if (plan === "none" && student.plan !== null) return false;
    if (plan !== "all" && plan !== "none" && student.plan !== plan) return false;
    const searchText = normalizeSearch([student.name, student.contractNumber, ...student.instructorNames].filter(Boolean).join(" "));
    return terms.every((term) => searchText.includes(term));
  });
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const shownPage = Math.min(page, pageCount);
  const rows = filtered.slice((shownPage - 1) * PAGE_SIZE, shownPage * PAGE_SIZE);
  const instructorOptions = instructors.filter((item) => students.some((student) => student.instructorIds.includes(item.id)));
  const totalHours = realActive.reduce((sum, student) => sum + student.progress.hours, 0);
  const totalKm = realActive.reduce((sum, student) => sum + student.progress.km, 0);
  function reset() { setQuery(""); setCategory("all"); setInstructor("all"); setStatus("active"); setPlan("all"); setPage(1); }
  return <div className="space-y-5">
    <div className="grid gap-3 sm:grid-cols-3">
      {[{ Icon: Users, name: "Aktív szerződéses tanulók", value: realActive.length }, { Icon: BookOpenCheck, name: "Rögzített tanórák", value: totalHours }, { Icon: CarFront, name: "Rögzített kilométer", value: totalKm }].map(({ Icon, name, value }) =>
        <section key={name} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-800"><Icon className="h-5 w-5" /></span>
          <div className="min-w-0"><p className="text-xl font-black text-[#101b35]">{numbers.format(value)}</p><p className="text-xs text-slate-500">{name}</p></div>
        </section>)}
    </div>
    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-black text-[#101b35]">Szűrés és keresés</h2>
        <Link href={"/admin/tanulok" + (includeTest ? "" : "?teszt=1")} className="text-xs font-bold text-amber-800 underline">{includeTest ? "Tesztfiókok elrejtése" : "Tesztfiókok megjelenítése"}</Link>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <label className="text-xs font-bold text-slate-600 sm:col-span-2 xl:col-span-3">Tanulónév, szerződésszám vagy oktató
          <input type="search" value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Keresés…" className={selectClass} />
        </label>
        <label className="text-xs font-bold text-slate-600">Kategória
          <select value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }} className={selectClass}>
            <option value="all">Minden kategória</option>{CATEGORY_OPTIONS.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label className="text-xs font-bold text-slate-600">Oktató
          <select value={instructor} onChange={(event) => { setInstructor(event.target.value); setPage(1); }} className={selectClass}>
            <option value="all">Minden oktató</option><option value="unassigned">Nincs hozzárendelve</option>{instructorOptions.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <label className="text-xs font-bold text-slate-600">Állapot
          <select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className={selectClass}>
            <option value="active">Aktív szerződések{includeTest ? " és tesztek" : ""}</option><option value="all">Minden állapot</option><option value="cancelled">Megszüntetett szerződések</option><option value="no-account">Mobilfiók nélküliek</option><option value="suspended">Szünetelő hozzáférés</option>
          </select>
        </label>
        <label className="text-xs font-bold text-slate-600">Képzés ütemezése
          <select value={plan} onChange={(event) => { setPlan(event.target.value); setPage(1); }} className={selectClass}>
            <option value="all">Minden képzés</option><option value="standard">Normál</option><option value="intensive">Intenzív</option><option value="none">Fiók nélkül / nincs beállítva</option>
          </select>
        </label>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-bold text-slate-700" role="status">{filtered.length} találat · {students.length} nyilvántartott tanuló</p><button type="button" onClick={reset} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50">Szűrők törlése</button></div>
    </section>
    {includeTest && <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">A tesztfiókok külön jelölve láthatók, az összesített valós tanulói mutatókban nem szerepelnek.</p>}
    <div className="grid gap-3">
      {rows.map((student) => <StudentCard key={student.key + (student.isTest ? "-test" : "")} student={student} />)}
      {!rows.length && <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-9 text-center"><Users className="mx-auto h-9 w-9 text-slate-400" /><h2 className="mt-3 font-black text-slate-800">Nincs megjeleníthető tanuló</h2><p className="mt-2 text-sm text-slate-500">Módosítsd a szűrőket, vagy hozd létre az első képzési szerződést.</p><Link href="/admin/szerzodesek" className="mt-4 inline-block text-sm font-bold text-amber-800 underline">Szerződéskészítő</Link></section>}
    </div>
    {pageCount > 1 && <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600"><button type="button" disabled={shownPage <= 1} onClick={() => setPage(shownPage - 1)} className="rounded-xl border bg-white px-4 py-2 font-bold disabled:opacity-40">Előző</button><span>{shownPage} / {pageCount}. oldal</span><button type="button" disabled={shownPage >= pageCount} onClick={() => setPage(shownPage + 1)} className="rounded-xl border bg-white px-4 py-2 font-bold disabled:opacity-40">Következő</button></div>}
  </div>;
}
