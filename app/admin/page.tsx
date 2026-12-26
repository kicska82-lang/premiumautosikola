import Link from "next/link";
import { ArrowRight, CalendarDays, ClipboardCheck, GraduationCap, MessageSquare } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { adminGroups } from "@/lib/admin-navigation";

export const dynamic = "force-dynamic";
export const metadata = { title: "Iskolavezetői központ" };

function todayBudapest() {
  const date = new Intl.DateTimeFormat("sv-SE", {timeZone:"Europe/Budapest",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(new Date());
  return date.replace(" ","T");
}

export default async function AdminPage() {
  const {supabase}=await requireAdmin();
  let counters: (number|null)[]=[null,null,null,null];
  try {
    const admin=createAdminClient();
    const results=await Promise.all([
      supabase.from("applications").select("id",{count:"exact",head:true}).eq("status","new"),
      supabase.from("training_contracts").select("id",{count:"exact",head:true}).eq("status","active"),
      admin.from("mobile_profiles").select("user_id",{count:"exact",head:true}).eq("role","student").eq("is_active",true).eq("is_test_account",false).eq("premium_active",true),
      admin.from("lesson_bookings").select("id",{count:"exact",head:true}).eq("is_test",false).eq("status","pending").gte("starts_at",todayBudapest())
    ]);
    counters=results.map(r=>r.error?null:r.count??0);
  } catch { /* A missing integration never implies zero records. */ }
  const metrics=[
    {label:"Új jelentkezések és érdeklődések",Icon:MessageSquare,href:"/admin/applications",value:counters[0]},
    {label:"Aktív képzési szerződések",Icon:ClipboardCheck,href:"/admin/szerzodesek",value:counters[1]},
    {label:"Aktív tanulói hozzáférések",Icon:GraduationCap,href:"/admin/tanulok",value:counters[2]},
    {label:"Jóváhagyásra váró időpontok",Icon:CalendarDays,href:"/admin/idopontok",value:counters[3]},
  ];
  return <div className="mx-auto max-w-7xl space-y-8">
    <header className="overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-[#1d3155] p-6 text-white shadow-sm sm:p-8">
      <p className="text-xs font-black uppercase tracking-[.2em] text-amber-300">Prémium Autósiskola</p>
      <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Iskolavezetői központ</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-200 sm:text-base">Az oktatás szervezése, a tanulók előrehaladása és a honlap tartalma egy helyen. Az adatok csak bejelentkezett, jogosult adminisztrátoroknak láthatók.</p>
      <div className="mt-5 flex flex-wrap gap-3"><Link href="/admin/idopontok" className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-3 text-sm font-black text-slate-950 hover:bg-amber-300">Központi naptár <ArrowRight size={16}/></Link><Link href="/admin/tanulok" className="rounded-xl border border-white/25 bg-white/5 px-4 py-3 text-sm font-bold text-white hover:bg-white/10">Tanulók áttekintése</Link></div>
    </header>
    <section aria-label="Összefoglaló mutatók" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map(({label,Icon,href,value})=><Link key={href} href={href} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-amber-400"><div className="flex items-center justify-between"><span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-50 text-amber-800"><Icon size={20}/></span><ArrowRight size={16} className="text-slate-400"/></div><p className="mt-4 text-3xl font-black text-slate-900">{value===null?"–":value.toLocaleString("hu-HU")}</p><p className="mt-1 text-sm font-semibold text-slate-600">{label}</p>{value===null&&<p className="mt-1 text-xs text-amber-800">Az adat most nem elérhető.</p>}</Link>)}
    </section>
    {adminGroups.map(group=><section key={group.title}><h2 className="text-xl font-black text-slate-900">{group.title}</h2><div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{group.items.filter(item=>item.href!=="/admin").map(item=><Link key={item.href} href={item.href} className="group flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-amber-400"><span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-lg">{item.icon}</span><div className="min-w-0 flex-1"><h3 className="text-sm font-bold text-slate-900 group-hover:text-amber-900">{item.label}</h3><p className="mt-1 text-xs leading-5 text-slate-600">{item.description}</p></div><ArrowRight size={16} className="mt-1 shrink-0 text-slate-400 group-hover:text-amber-700"/></Link>)}</div></section>)}
  </div>;
}
