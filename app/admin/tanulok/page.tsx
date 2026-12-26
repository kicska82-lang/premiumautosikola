import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStudentOverview } from "./data";
import StudentList from "./StudentList";

export const dynamic = "force-dynamic";
export const metadata = { title: "Tanulói haladás – Prémium Autósiskola" };

export default async function StudentsPage({ searchParams }: { searchParams: Promise<{ teszt?: string }> }) {
  await requireAdmin();
  const includeTest = (await searchParams).teszt === "1";
  let result: Awaited<ReturnType<typeof getStudentOverview>> | null = null;
  try {
    result = await getStudentOverview(createAdminClient(), includeTest);
  } catch {
    // Don't present incomplete or incorrect totals or raw database diagnostics.
  }
  return <div className="mx-auto min-w-0 max-w-6xl space-y-6">
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-sm font-bold uppercase tracking-wider text-amber-700">Iskolavezetői központ</p><h1 className="mt-1 text-3xl font-black text-[#101b35]">Tanulói haladás és vezetési kartonok</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">A szerződéses tanulók és portálhozzáférésük, hozzárendelt oktatóik, rögzített gyakorlati teljesítésük. Az összesítés a digitális kartonban szereplő, nem szimulált órákból és kilométeróra-állásokból készül.</p></div>
      <Link href="/admin/mobilapp" className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50">Fiókok kezelése</Link>
    </header>
    <p className="rounded-xl border border-sky-200 bg-sky-50 p-4 text-sm leading-6 text-sky-950"><strong>Tájékoztató mutatók.</strong> B kategóriában a 29 tanórás és 580 km-es viszonyítás a haladás áttekintését segíti; a vizsgára bocsátás egyéb feltételeit és a hatósági nyilvántartást nem helyettesíti. A tesztfiókok nem számítanak bele a valós összesítésbe.</p>
    {result ? <StudentList key={String(includeTest)} {...result} includeTest={includeTest} /> : <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">Nem sikerült betölteni a tanulói adatokat. Próbáld újra később; az oldal nem mutat hiányos összesítéseket. <Link href={"/admin/tanulok" + (includeTest ? "?teszt=1" : "")} className="font-bold underline">Újrapróbálás</Link></div>}
  </div>;
}
