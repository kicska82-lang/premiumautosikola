"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Clock3, RefreshCw } from "lucide-react";
import { getMobileCloud, type MobileProfile } from "@/lib/mobile-drive-cloud";
import { DEFAULT_BOOKING_LIMITS, parseBookingQuota, type BookingQuota } from "@/lib/booking-limits";

type Status = "pending" | "approved" | "proposed" | "declined" | "cancelled";
type Booking = { id: string; start: string; original: string; hours: number; status: Status; student: string; instructor: string; test: boolean };
type Instructor = { id: string; name: string; availability: { day: string; from: string; to: string }[] };
type Dashboard = { plan: "standard" | "intensive"; limits?: BookingQuota; test: boolean; today: string; instructors: Instructor[]; bookings: Booking[] };
type Action = "request" | "approve" | "propose" | "accept" | "decline" | "cancel";
const statusLabels: Record<Status,string> = { pending:"Jóváhagyásra vár", approved:"Jóváhagyva", proposed:"Új időpont felajánlva", declined:"Elutasítva", cancelled:"Lemondva" };
const colors: Record<Status,string> = {pending:"bg-amber-100 text-amber-900",approved:"bg-emerald-100 text-emerald-900",proposed:"bg-blue-100 text-blue-900",declined:"bg-slate-100 text-slate-600",cancelled:"bg-slate-100 text-slate-600"};
const field = "mt-1 w-full min-w-0 rounded-xl border border-slate-200 bg-white p-2.5 text-sm font-bold text-slate-900 focus:border-amber-500 focus:outline-none";
const primary = "rounded-xl bg-[#101b35] px-3 py-3 text-xs font-black text-white disabled:opacity-40";
const secondary = "rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 disabled:opacity-40";
const days = ["Vasárnap","Hétfő","Kedd","Szerda","Csütörtök","Péntek","Szombat"];
function addDays(date: string, count: number) {
  const d = new Date(date + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + count);
  return d.toISOString().slice(0,10);
}
function monday(date: string) { return addDays(date,-((new Date(date+"T12:00:00Z").getUTCDay()+6)%7)); }
function dayLabel(date: string) {return new Intl.DateTimeFormat("hu-HU",{month:"short",day:"numeric",weekday:"short",timeZone:"UTC"}).format(new Date(date+"T12:00:00Z"));}
function startLabel(start: string, hours: number) {
  const d=new Date(start.slice(0,16)+"Z"), end=new Date(d.getTime()+hours*50*60000);
  const hh=(v:Date)=>v.toISOString().slice(11,16);
  return dayLabel(start.slice(0,10))+" · "+hh(d)+"–"+hh(end);
}
function budapestNow(){
  const parts=new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Budapest",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(new Date());
  return parts.replace(" ","T");
}

export default function LessonBooking({profile}:{profile:MobileProfile}) {
  const [data,setData] = useState<Dashboard|null>(null);
  const [week,setWeek] = useState("");
  const [date,setDate] = useState("");
  const [time,setTime] = useState("09:00");
  const [hours,setHours] = useState(2);
  const [instructor,setInstructor] = useState("");
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [notice,setNotice] = useState("");
  const [counter,setCounter] = useState<string|null>(null);
  const [counterDate,setCounterDate] = useState("");
  const [counterTime,setCounterTime] = useState("");
  const [confirmCancel,setConfirmCancel] = useState<string|null>(null);
  const student = profile.role==="student";

  const load=useCallback(async()=>{
    const {data:result,error:reason}=await getMobileCloud().rpc("booking_dashboard");
    if(reason) throw reason;
    const dashboard=result as Dashboard;
    setData(dashboard);
    setWeek(v=>v||monday(dashboard.today));
    setDate(v=>v||dashboard.today);
    setInstructor(v=>dashboard.instructors.some(i=>i.id===v)?v:dashboard.instructors[0]?.id||"");
  },[]);
  useEffect(()=>{
    let live=true;
    const refresh=()=>{void load().catch(()=>{if(live)setError("Az időpontfoglaló jelenleg nem elérhető. Próbáld meg újra később.");});};
    refresh();
    const timer=window.setInterval(()=>{if(document.visibilityState==="visible") refresh();},45000);
    window.addEventListener("focus",refresh);
    return()=>{live=false;window.clearInterval(timer);window.removeEventListener("focus",refresh);};
  },[load]);

  async function act(action: Action, id?:string, start?:string) {
    setBusy(true);setError("");setNotice("");
    try {
      const {error:reason}=await getMobileCloud().rpc("booking_action",{
        p_action:action,p_id:id||null,p_instructor:action==="request"?instructor:null,
        p_start:start||null,p_hours:action==="request"?hours:null,
      });
      if(reason)throw reason;
      setCounter(null);setConfirmCancel(null);
      setNotice(action==="request"?"A kérés elküldve az oktatódnak. Még nem végleges időpont.":action==="propose"?"Az új időpont a tanuló válaszára vár.":action==="approve"||action==="accept"?"Az időpont jóváhagyva.":"A foglalás lezárva.");
      if(start)setWeek(monday(start.slice(0,10)));
      await load();
    }catch(reason){
      const message=reason&&typeof reason==="object"&&"message" in reason?String(reason.message):"Nem sikerült a művelet.";
      setError(message);
    }finally{setBusy(false);}
  }
  async function refresh(){setError("");try{await load();}catch{setError("A foglalások frissítése nem sikerült.");}}
  const now=budapestNow();
  const quota=parseBookingQuota(data?.limits) ?? DEFAULT_BOOKING_LIMITS[data?.plan ?? "standard"];
  const maxHours=quota.hours;
  const maxSessions=quota.sessions;
  const active=(b:Booking)=>b.status==="approved"||(["pending","proposed"].includes(b.status)&&b.start.slice(0,16)>now);
  const weekly=data?.bookings.filter(b=>b.start.slice(0,10)>=week&&b.start.slice(0,10)<addDays(week,7))||[];
  const reserved=weekly.filter(active);
  const used=reserved.reduce((sum,b)=>sum+b.hours,0);
  const selectedWeek=monday(date||data?.today||new Date().toISOString().slice(0,10));
  const selectedReserved=data?.bookings.filter(b=>active(b)&&monday(b.start.slice(0,10))===selectedWeek)||[];
  const overLimit=selectedReserved.reduce((sum,b)=>sum+b.hours,0)+hours>maxHours||selectedReserved.length>=maxSessions;
  const pending=data?.bookings.filter(b=>b.status===(student?"proposed":"pending")&&b.start.slice(0,16)>now)||[];
  const chosenInstructor=data?.instructors.find(i=>i.id===instructor);
  const chosenDay=date?days[new Date(date+"T12:00:00Z").getUTCDay()]:"";
  const availability=Array.isArray(chosenInstructor?.availability)?chosenInstructor.availability.filter(a=>a.day===chosenDay):[];
  function changeWeek(next:string){setWeek(next);setDate(next<(data?.today||"")?data!.today:next);}
  function renderBooking(b:Booking){
    const future=b.start.slice(0,16)>now;
    const expired=!future&&(b.status==="pending"||b.status==="proposed");
    return <article key={b.id} className="rounded-2xl border border-slate-200 bg-white p-3">
      <div className="flex flex-wrap items-start justify-between gap-2"><div><p className="text-sm font-black text-slate-900">{startLabel(b.start,b.hours)}</p><p className="mt-1 text-xs text-slate-500">{student?b.instructor:b.student} · {b.hours} tanóra{b.test?" · TESZT":""}</p></div><span className={"rounded-full px-2 py-1 text-[10px] font-black "+(expired?colors.cancelled:colors[b.status])}>{expired?"Lejárt kérés":statusLabels[b.status]}</span></div>
      {b.status==="proposed"&&<p className="mt-2 text-xs text-blue-800">Eredeti kérés: {startLabel(b.original,b.hours)}. {student?"Az új időpontot neked kell elfogadnod.":"A tanuló válaszára vár."}</p>}
      {future&&<div className="mt-3 flex flex-wrap gap-2">
        {!student&&b.status==="pending"&&<button disabled={busy} onClick={()=>act("approve",b.id)} className={primary}>Jóváhagyás</button>}
        {!student&&["pending","proposed"].includes(b.status)&&<button disabled={busy} onClick={()=>{setCounter(b.id);setCounterDate(b.start.slice(0,10));setCounterTime(b.start.slice(11,16));}} className={secondary}>Másik időpont ajánlása</button>}
        {student&&b.status==="proposed"&&<button disabled={busy} onClick={()=>act("accept",b.id)} className={primary}>Elfogadom az új időpontot</button>}
        {((!student&&["pending","proposed"].includes(b.status))||(student&&b.status==="proposed"))&&<button disabled={busy} onClick={()=>act("decline",b.id)} className={secondary}>Elutasítás</button>}
        {["pending","proposed","approved"].includes(b.status)&&<button disabled={busy} onClick={()=>setConfirmCancel(b.id)} className={secondary}>Lemondás</button>}
      </div>}
      {confirmCancel===b.id&&<div className="mt-3 rounded-xl bg-amber-50 p-3 text-xs"><p>Biztosan lemondod ezt az időpontot? A másik fél a felületén látni fogja.</p><div className="mt-2 flex gap-2"><button disabled={busy} onClick={()=>act("cancel",b.id)} className={primary}>Igen, lemondom</button><button onClick={()=>setConfirmCancel(null)} className={secondary}>Mégsem</button></div></div>}
      {counter===b.id&&<form className="mt-3 space-y-3 rounded-xl bg-blue-50 p-3" onSubmit={e=>{e.preventDefault();void act("propose",b.id,counterDate+"T"+counterTime);}}><p className="text-xs font-black text-blue-950">Új időpont · {b.hours} tanóra</p><div className="grid grid-cols-2 gap-2"><label className="text-xs font-bold">Dátum<input required type="date" min={data?.today} max={data?addDays(data.today,90):undefined} value={counterDate} onChange={e=>setCounterDate(e.target.value)} className={field}/></label><label className="text-xs font-bold">Kezdés<input required type="time" value={counterTime} onChange={e=>setCounterTime(e.target.value)} className={field}/></label></div><div className="flex flex-wrap gap-2"><button disabled={busy} className={primary}>Ajánlat küldése</button><button type="button" onClick={()=>setCounter(null)} className={secondary}>Mégsem</button></div></form>}
    </article>;
  }

  return <section className="mb-4 space-y-4 rounded-[26px] border border-slate-200 bg-white p-4 shadow-sm sm:p-5" aria-label="Vezetési időpontfoglaló">
    <div className="flex items-start justify-between gap-3"><div className="flex items-start gap-3"><div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-amber-100 text-amber-800"><CalendarDays size={23}/></div><div><p className="text-[10px] font-black uppercase tracking-wider text-amber-700">{student?"Tervezd meg a heted":"Oktatói időbeosztás"}</p><h2 className="text-xl font-black text-[#101b35]">{student?"Vezetési időpontjaim":"Vezetési naptár"}</h2></div></div><button onClick={refresh} aria-label="Foglalások frissítése" className="rounded-xl border p-2.5 text-slate-600"><RefreshCw size={17}/></button></div>
    {error&&<p role="alert" className="rounded-xl bg-red-50 p-3 text-xs font-bold text-red-800">{error}</p>}
    {notice&&<p role="status" className="rounded-xl bg-emerald-50 p-3 text-xs font-bold text-emerald-900">{notice}</p>}
    {!data?<p className="text-sm text-slate-500">{error?"Frissítsd a foglalót az újrapróbálkozáshoz.":"Időpontok betöltése…"}</p>:<>
      {data.test&&<p className="rounded-xl bg-amber-50 p-3 text-xs font-bold">Elkülönített tesztfiók: nem foglal valódi oktatási időt.</p>}
      {pending.length>0&&<div className="space-y-2 rounded-2xl bg-amber-50 p-3"><p className="text-xs font-black uppercase tracking-wide text-amber-900">{student?"Válaszodra vár":"Jóváhagyásra vár"} · {pending.length}</p>{pending.map(renderBooking)}</div>}
      <div className="flex items-center justify-between gap-2"><button onClick={()=>changeWeek(addDays(week,-7))} disabled={week<=addDays(monday(data.today),-28)} aria-label="Előző hét" className={secondary}><ChevronLeft size={18}/></button><div className="text-center"><p className="text-xs font-black text-slate-900">{dayLabel(week)} – {dayLabel(addDays(week,6))}</p><p className="text-[10px] text-slate-500">{week===monday(data.today)?"Ez a hét":week===addDays(monday(data.today),7)?"Következő hét":week.slice(0,4)}</p></div><button onClick={()=>changeWeek(addDays(week,7))} disabled={week>=monday(addDays(data.today,90))} aria-label="Következő hét" className={secondary}><ChevronRight size={18}/></button></div>
      {student&&<div className="rounded-2xl bg-[#101b35] p-4 text-white"><div className="flex justify-between gap-2"><p className="text-xs font-black text-amber-300">{data.plan==="intensive"?"Intenzív":"Normál"} képzés</p><p className="text-[10px] text-slate-300">Hétfő–vasárnap</p></div><div className="mt-2 grid grid-cols-2 gap-2"><div><p className="text-2xl font-black">{used}/{maxHours}<span className="ml-1 text-xs">tanóra</span></p><div className="mt-2 h-1.5 rounded-full bg-white/15"><div className="h-full rounded-full bg-amber-400" style={{width:Math.min(100,used/maxHours*100)+"%"}}/></div></div><div><p className="text-2xl font-black">{reserved.length}/{maxSessions}<span className="ml-1 text-xs">alkalom</span></p><div className="mt-2 h-1.5 rounded-full bg-white/15"><div className="h-full rounded-full bg-amber-400" style={{width:Math.min(100,reserved.length/maxSessions*100)+"%"}}/></div></div></div><p className="mt-3 text-[10px] leading-4 text-slate-300">A függő, felajánlott és jóváhagyott időpontok is beleszámítanak a keretbe.</p></div>}
      <div className="grid grid-cols-7 gap-1">{Array.from({length:7},(_,i)=>{const d=addDays(week,i), count=weekly.filter(b=>b.start.slice(0,10)===d&&active(b)).length;return <button key={d} disabled={!student||d<data.today||d>addDays(data.today,90)} onClick={()=>setDate(d)} className={"min-w-0 rounded-xl border px-0.5 py-2 text-center "+(date===d&&student?"border-amber-400 bg-amber-50":"border-slate-100 bg-slate-50")}><span className="block text-[9px] font-bold text-slate-500">{["H","K","Sze","Cs","P","Szo","V"][i]}</span><strong className="block text-sm">{Number(d.slice(8,10))}</strong><span className={"mx-auto mt-1 block h-1.5 w-1.5 rounded-full "+(count?"bg-amber-500":"bg-slate-200")}/></button>;})}</div>
      {weekly.length>0?<div className="space-y-2">{weekly.filter(b=>!pending.some(p=>p.id===b.id)).map(renderBooking)}</div>:<p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500">Erre a hétre még nincs időpont.</p>}
      {student&&data.instructors.length>0&&<form className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50/60 p-4" onSubmit={e=>{e.preventDefault();void act("request",undefined,date+"T"+time);}}><div className="flex items-center gap-2"><Clock3 size={17} className="text-amber-800"/><h3 className="text-sm font-black text-slate-900">Új időpont kérése</h3></div><label className="block text-xs font-bold text-slate-700">Oktató<select value={instructor} onChange={e=>setInstructor(e.target.value)} required className={field}>{data.instructors.map(i=><option key={i.id} value={i.id}>{i.name}</option>)}</select></label><div className="grid grid-cols-2 gap-2"><label className="text-xs font-bold text-slate-700">Dátum<input type="date" min={data.today} max={addDays(data.today,90)} value={date} onChange={e=>{setDate(e.target.value);if(e.target.value)setWeek(monday(e.target.value));}} required className={field}/></label><label className="text-xs font-bold text-slate-700">Kezdési idő<input type="time" value={time} onChange={e=>setTime(e.target.value)} required className={field}/></label></div>{availability.length>0&&<p className="text-xs text-slate-600">Az oktató megadott heti idősávja: {availability.map(a=>a.from+"–"+a.to).join(", ")}.</p>}<label className="block text-xs font-bold text-slate-700">Időtartam<select value={hours} onChange={e=>setHours(Number(e.target.value))} className={field}><option value={1}>1 tanóra · 50 perc</option><option value={2}>2 tanóra · 100 perc</option></select></label>{overLimit&&<p className="rounded-xl bg-red-50 p-2 text-xs font-bold text-red-800">Ezzel túllépnéd a kiválasztott hét keretét.</p>}<button disabled={busy||overLimit||!date||!time||!instructor||date+"T"+time<=now} className={primary+" w-full"}>{busy?"Mentés…":"Időpont kérése az oktatótól"}</button><p className="text-[10px] leading-4 text-slate-600">Ez még csak kérés. A vezetési időpont az oktató jóváhagyásával, vagy az általa ajánlott másik időpont elfogadásával válik véglegessé.</p></form>}
      {student&&!data.instructors.length&&<p className="rounded-xl bg-slate-50 p-3 text-xs">A foglaláshoz aktív szerződés és hozzárendelt oktató szükséges.</p>}
      {!student&&<p className="text-[10px] leading-4 text-slate-500">A tanulók kéréseit jóváhagyhatod vagy másik időpontot ajánlhatsz. A rendszer a jóváhagyott és felajánlott időpontok ütközését ellenőrzi.</p>}
    </>}
  </section>;
}
