import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  addDays, BOOKING_STATUSES, budapestNow, clockLabel, dateLabel, endClock,
  isAwaiting, isDateLabel, mondayOf, statusIs, statusLabel, statusStyle,
  type Booking,
} from "./calendar";

export const dynamic = "force-dynamic";

const PATH = "/admin/idopontok";
const WEEKDAY = ["Hétfő", "Kedd", "Szerda", "Csütörtök", "Péntek", "Szombat", "Vasárnap"];
const PAGE_SIZE = 500;
const VALID_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
type Params = Record<string, string | string[] | undefined>;
type Profile = { user_id: string; display_name: string; role: "student" | "instructor" };

function first(value: string | string[] | undefined) {
  return typeof value === "string" ? value : value?.[0] ?? "";
}

function idFilter(value: string | string[] | undefined) {
  const id = first(value).toLowerCase();
  return VALID_ID.test(id) ? id : "";
}

function url(week: string, instructor: string, student: string, status: string, tests: boolean) {
  const search = new URLSearchParams({ week });
  if (instructor) search.set("instructor", instructor);
  if (student) search.set("student", student);
  if (status) search.set("status", status);
  if (tests) search.set("test", "1");
  return `${PATH}?${search.toString()}`;
}

async function weekData(week: string, end: string, tests: boolean) {
  // Called only after the server-side requireAdmin check. No service credentials,
  // names or booking data are made available through a public API or client bundle.
  const admin = createAdminClient();
  const bookings: Booking[] = [];
  for (let from = 0;; from += PAGE_SIZE) {
    let query = admin.from("lesson_bookings")
      .select("id,student_user_id,instructor_user_id,starts_at,requested_at,lesson_hours,status,is_test")
      .gte("starts_at", `${week}T00:00:00`).lt("starts_at", `${end}T00:00:00`);
    if (!tests) query = query.eq("is_test", false);
    const { data, error } = await query.order("starts_at").order("id").range(from, from + PAGE_SIZE - 1);
    if (error || !data) throw new Error("A foglalások betöltése nem sikerült.");
    bookings.push(...(data as Booking[]));
    if (data.length < PAGE_SIZE) break;
  }
  const ids = [...new Set(bookings.flatMap(b => [b.student_user_id, b.instructor_user_id]))];
  const profiles: Profile[] = [];
  for (let offset = 0; offset < ids.length; offset += 100) {
    const { data, error } = await admin.from("mobile_profiles")
      .select("user_id,display_name,role").in("user_id", ids.slice(offset, offset + 100));
    if (error || !data) throw new Error("A foglalásokhoz tartozó nevek nem érhetők el.");
    profiles.push(...(data as Profile[]));
  }
  return { bookings, profiles };
}

const field = "mt-1 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900";
const navButton = "rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-800 shadow-sm transition hover:bg-slate-50";

function SelectProfile({ label, name, selected, profiles }: {
  label: string; name: string; selected: string; profiles: Profile[];
}) {
  return <label className="min-w-0 text-xs font-bold text-slate-600">{label}
    <select name={name} defaultValue={selected} className={field}>
      <option value="">Mindegyik</option>
      {selected && !profiles.some(p => p.user_id === selected) && <option value={selected}>Kiválasztott fiók (nincs foglalása ezen a héten)</option>}
      {profiles.map(p => <option key={p.user_id} value={p.user_id}>{p.display_name}</option>)}
    </select>
  </label>;
}

function Metric({ label, value, detail, color }: { label: string; value: number; detail: string; color: string }) {
  return <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
    <p className="text-xs font-bold text-slate-500">{label}</p>
    <p className={`mt-2 text-3xl font-black ${color}`}>{value}</p>
    <p className="mt-1 text-xs text-slate-500">{detail}</p>
  </div>;
}

export default async function SchoolCalendarPage({ searchParams }: { searchParams: Promise<Params> }) {
  await requireAdmin();
  const params = await searchParams;
  const localNow = budapestNow();
  const today = localNow.slice(0, 10);
  const todayWeek = mondayOf(today);
  const date = first(params.week);
  const week = mondayOf(isDateLabel(date) ? date : today);
  const end = addDays(week, 7);
  const instructor = idFilter(params.instructor);
  const student = idFilter(params.student);
  const rawStatus = first(params.status);
  const status = statusIs(rawStatus) ? rawStatus : "";
  const tests = first(params.test) === "1";
  const selected = (b: Booking) => (!instructor || b.instructor_user_id === instructor) && (!student || b.student_user_id === student) && (!status || b.status === status);
  let bookings: Booking[] = [];
  let profiles: Profile[] = [];
  let loadError = false;
  try {
    ({ bookings, profiles } = await weekData(week, end, tests));
  } catch {
    loadError = true;
  }
  const visible = bookings.filter(selected);
  const profilesById = new Map(profiles.map(profile => [profile.user_id, profile.display_name]));
  const getName = (id: string) => profilesById.get(id) ?? "Név nem elérhető";
  const options = (role: Profile["role"]) => profiles.filter(p => p.role === role).sort((a, b) => a.display_name.localeCompare(b.display_name, "hu"));
  const approved = visible.filter(b => b.status === "approved");
  const waiting = visible.filter(b => b.status === "pending" && isAwaiting(b, localNow));
  const proposed = visible.filter(b => b.status === "proposed" && isAwaiting(b, localNow));
  const closed = visible.filter(b => b.status === "declined" || b.status === "cancelled" || ((b.status === "pending" || b.status === "proposed") && !isAwaiting(b, localNow)));
  const hours = approved.reduce((sum, b) => sum + b.lesson_hours, 0);
  const filters = Boolean(instructor || student || status || tests);
  const days = WEEKDAY.map((name, i) => ({ name, day: addDays(week, i) }));

  return <div className="mx-auto min-w-0 max-w-7xl space-y-6">
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p className="text-sm font-bold uppercase tracking-wider text-amber-700">Iskolavezetői központ</p>
        <h1 className="mt-1 text-3xl font-black tracking-tight text-slate-900">Központi vezetési naptár</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">Az összes oktató és tanuló heti vezetési időpontjai egy helyen. A jóváhagyást és az ellenajánlatokat továbbra is az érintett oktató, az elfogadást pedig a tanuló intézi a saját felületén.</p>
      </div>
      <Link href="/admin/mobilapp" className={navButton}>Tanulói és oktatói fiókok →</Link>
    </header>

    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5" aria-label="Hét és szűrők">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-900">{dateLabel(week)} – {dateLabel(addDays(week, 6))}</h2>
          <p className="mt-1 text-xs text-slate-500">Hétfő–vasárnap · Budapest szerinti helyi idő</p>
        </div>
        <nav className="flex flex-wrap gap-2" aria-label="Hetek">
          <Link className={navButton} href={url(addDays(week, -7), instructor, student, status, tests)}>← Előző hét</Link>
          <Link className={navButton} href={url(todayWeek, instructor, student, status, tests)}>Ez a hét</Link>
          <Link className={navButton} href={url(end, instructor, student, status, tests)}>Következő hét →</Link>
        </nav>
      </div>
      <form method="GET" action={PATH} className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2 xl:grid-cols-4">
        <label className="min-w-0 text-xs font-bold text-slate-600">Ugrás dátumra
          <input type="date" name="week" min="2000-01-01" max="2099-12-31" defaultValue={week} className={field} />
        </label>
        <SelectProfile label="Oktató (a hét foglalásaiból)" name="instructor" selected={instructor} profiles={options("instructor")} />
        <SelectProfile label="Tanuló (a hét foglalásaiból)" name="student" selected={student} profiles={options("student")} />
        <label className="min-w-0 text-xs font-bold text-slate-600">Állapot
          <select name="status" defaultValue={status} className={field}>
            <option value="">Minden állapot</option>
            {BOOKING_STATUSES.map(value => <option key={value} value={value}>{statusLabel[value]}{value === "pending" || value === "proposed" ? " (lejártakat is)" : ""}</option>)}
          </select>
        </label>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2 xl:col-span-4">
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-600"><input type="checkbox" name="test" value="1" defaultChecked={tests} className="h-4 w-4" /> Tesztfoglalások megjelenítése</label>
          <button type="submit" className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white hover:bg-slate-800">Megjelenítés</button>
          {filters && <Link href={url(week, "", "", "", false)} className="text-sm font-bold text-slate-600 underline">Szűrők törlése</Link>}
        </div>
      </form>
    </section>

    {loadError ? <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm font-semibold text-red-800">A naptár adatai nem tölthetők be. Kérjük, próbálja újra később.</div> : <>
      {tests && <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">A nézet tesztfoglalásokat is tartalmaz. Ezek nem minősülnek valódi vezetési időpontnak.</p>}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="A megjelenített foglalások összesítése">
        <Metric label="Jóváhagyva" value={approved.length} detail={`${hours} ütemezett tanóra`} color="text-emerald-700" />
        <Metric label="Oktatói válaszra vár" value={waiting.length} detail="Jövőbeli időpontkérések" color="text-amber-700" />
        <Metric label="Tanulói válaszra vár" value={proposed.length} detail="Jövőbeli ellenajánlatok" color="text-blue-700" />
        <Metric label="Lezárt / lejárt" value={closed.length} detail="Lemondott, elutasított vagy lejárt" color="text-slate-600" />
      </div>
      <section className="space-y-3" aria-label="Heti naptár">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-black text-slate-900">Heti áttekintés <span className="ml-1 rounded-full bg-slate-200 px-2 py-1 text-xs font-bold text-slate-600">{visible.length} bejegyzés</span></h2>
          <span className="text-xs text-slate-500">{filters ? "Szűrt nézet" : "Minden valódi foglalás"}</span>
        </div>
        {!visible.length && <p className="rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-600">{filters ? "Egyetlen foglalás sem felel meg a kiválasztott feltételeknek ezen a héten." : "Ezen a héten még nincs valódi foglalás."}</p>}
        <div className="grid min-w-0 gap-3 sm:grid-cols-2 2xl:grid-cols-4">
          {days.map(({ name, day }) => {
            const entries = visible.filter(b => b.starts_at.slice(0, 10) === day);
            return <section key={day} className={`min-w-0 rounded-2xl border bg-white shadow-sm ${day === today ? "border-amber-400 ring-1 ring-amber-200" : "border-slate-200"}`}>
              <div className={`flex items-center justify-between gap-2 rounded-t-2xl border-b px-4 py-3 ${day === today ? "border-amber-200 bg-amber-50" : "border-slate-100 bg-slate-50"}`}>
                <div><h3 className="text-sm font-black text-slate-900">{name} {day === today && <span className="ml-1 rounded-full bg-amber-200 px-2 py-0.5 text-[10px] text-amber-900">Ma</span>}</h3><p className="text-xs text-slate-500">{dateLabel(day, { month: "short", day: "numeric" })}</p></div>
                <span className="rounded-full bg-white px-2 py-1 text-xs font-bold text-slate-500">{entries.length}</span>
              </div>
              <div className="space-y-2 p-3">
                {!entries.length ? <p className="py-4 text-center text-xs text-slate-400">Nincs foglalás</p> : entries.map(b => {
                  const expired = (b.status === "pending" || b.status === "proposed") && !isAwaiting(b, localNow);
                  const changed = b.starts_at !== b.requested_at;
                  const style = expired ? statusStyle.cancelled : statusStyle[b.status];
                  return <article key={b.id} className={`min-w-0 rounded-xl border p-3 ${style}`}>
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <p className="text-sm font-black tabular-nums">{clockLabel(b.starts_at)}–{endClock(b.starts_at, b.lesson_hours)}</p>
                      <span className="text-xs font-bold">{b.lesson_hours} tanóra</span>
                    </div>
                    <p className="mt-1 text-[11px] font-bold uppercase tracking-wide">{expired ? "Lejárt – nem véglegesített" : statusLabel[b.status]}</p>
                    <dl className="mt-2 text-xs leading-5 break-words">
                      <div><dt className="inline font-semibold">Tanuló: </dt><dd className="inline font-bold">{getName(b.student_user_id)}</dd></div>
                      <div><dt className="inline font-semibold">Oktató: </dt><dd className="inline font-bold">{getName(b.instructor_user_id)}</dd></div>
                    </dl>
                    {changed && <p className="mt-2 border-t border-current/10 pt-2 text-xs">Eredeti kérés: {dateLabel(b.requested_at.slice(0, 10), { month: "short", day: "numeric" })} {clockLabel(b.requested_at)}</p>}
                    {b.is_test && <span className="mt-2 inline-flex rounded-full border border-current/20 px-2 py-0.5 text-[10px] font-black uppercase">Teszt</span>}
                  </article>;
                })}
              </div>
            </section>;
          })}
        </div>
        <p className="text-xs leading-5 text-slate-500">Egy tanóra 50 perces foglalási egység. A naptár a kért és ütemezett időpontokat mutatja, nem a teljesített vezetési órákat; ezeket a vezetési kartonban kell ellenőrizni. A lejárt függő kérések és a lemondott időpontok nem végleges foglalások.</p>
      </section>
    </>}
  </div>;
}
