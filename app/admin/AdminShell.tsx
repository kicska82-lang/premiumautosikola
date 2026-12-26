"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { adminGroups } from "@/lib/admin-navigation";
import { Menu, X, ExternalLink } from "lucide-react";

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  if (pathname === "/admin/login") return <>{children}</>;
  return <div className="min-h-screen bg-slate-100 lg:flex">
    <aside className="sticky top-0 z-30 w-full shrink-0 bg-slate-900 text-white shadow-sm lg:h-screen lg:w-64 lg:overflow-y-auto xl:w-72">
      <div className="flex items-center justify-between gap-3 border-b border-slate-700 px-4 py-4 lg:block lg:px-6 lg:py-6">
        <Link href="/admin" onClick={()=>setMobileOpen(false)} className="block"><p className="text-xl font-black text-white">Prémium Autósiskola</p><p className="mt-1 text-[11px] font-bold uppercase tracking-wider text-amber-300">Iskolavezetői központ</p></Link>
        <button type="button" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10 lg:hidden" aria-label={mobileOpen?"Menü bezárása":"Menü megnyitása"} aria-expanded={mobileOpen} onClick={()=>setMobileOpen(!mobileOpen)}>{mobileOpen?<X size={20}/>:<Menu size={20}/>}</button>
      </div>
      <nav aria-label="Adminisztráció menü" className={(mobileOpen?"block max-h-[76vh] overflow-y-auto ":"hidden ")+"space-y-5 px-3 py-4 lg:block lg:max-h-none lg:overflow-visible"}>
        {adminGroups.map(group=><div key={group.title}><p className="px-3 pb-2 text-[10px] font-black uppercase tracking-widest text-slate-400">{group.title}</p><div className="space-y-1">{group.items.map(item=>{
          const active=item.href==="/admin"?pathname==="/admin":pathname===item.href||pathname.startsWith(item.href+"/");
          return <Link key={item.href} href={item.href} onClick={()=>setMobileOpen(false)} aria-current={active?"page":undefined} className={"flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition "+(active?"bg-amber-400 text-slate-950":"text-slate-100 hover:bg-slate-800")}><span className="w-6 shrink-0 text-center" aria-hidden="true">{item.icon}</span><span>{item.label}</span></Link>;
        })}</div></div>)}
        <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl border border-slate-700 px-3 py-3 text-xs font-bold text-amber-300 hover:bg-slate-800">Honlap megnyitása <ExternalLink size={14}/></a>
      </nav>
    </aside>
    <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
  </div>;
}
