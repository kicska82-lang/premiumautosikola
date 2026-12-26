import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { HOMEPAGE_SELECT,parseHomepageSettings } from "@/lib/homepage-settings";
import HomepageForm from "./HomepageForm";

export const dynamic="force-dynamic";
export default async function HomepageAdmin(){
  const {supabase}=await requireAdmin();
  const {data,error}=await supabase.from("homepage_settings").select(HOMEPAGE_SELECT).eq("id","main").single();
  const settings=parseHomepageSettings(data);
  return <div className="mx-auto max-w-5xl"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-sm font-bold uppercase tracking-widest text-amber-700">Tartalomkezelés</p><h1 className="mt-1 text-4xl font-black">Főoldal és akciók</h1><p className="mt-2 text-slate-600">A mentés azonnal megjelenik a nyilvános oldalon. Az árak és hatósági vizsgadíjak a Képzések menüben maradnak.</p></div><Link href="/" target="_blank" rel="noreferrer" className="rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white">Honlap megnyitása ↗</Link></div>
    <div className="mt-5 grid gap-3 md:grid-cols-3">{[{href:"/admin/hero",title:"Főcím, háttérkép, Educatio",text:"A kezdőképernyő címét, leírását, hátterét és a tényleges beiratkozási linket itt állíthatod."},{href:"/admin/courses",title:"Árak és képzési kártyák",text:"Az alapdíjakból számol a díjkalkulátor és az akció."},{href:"/admin/instructors",title:"Oktatók, képek, elérhetőség",text:"Profilok és oktatói időbeosztások."}].map(x=><Link key={x.href} href={x.href} className="rounded-xl border bg-white p-4 shadow-sm hover:border-amber-500"><h2 className="font-bold">{x.title} →</h2><p className="mt-2 text-sm text-slate-600">{x.text}</p></Link>)}</div>
    {error||!settings?<p className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">A főoldali beállítások nem tölthetők be. A nyilvános oldalt nem módosítottuk.</p>:<HomepageForm settings={settings}/>}
  </div>;
}
