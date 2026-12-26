"use client";
import {useState,useTransition} from "react";
import {updateCallbackStatus,deleteClosedCallback} from "./actions";
export default function CallbackControls({id,status}:{id:string,status:string}){
 const [pending,startTransition]=useTransition(); const [error,setError]=useState("");
 const run=(action:(data:FormData)=>Promise<void>,newStatus?:string)=>startTransition(async()=>{setError("");const data=new FormData();data.set("id",id);if(newStatus)data.set("status",newStatus);try{await action(data)}catch{setError("A művelet nem sikerült.")}});
 return <div className="mt-4 flex flex-wrap items-center gap-2"><select aria-label="Érdeklődés állapota" value={status} disabled={pending} onChange={e=>run(updateCallbackStatus,e.target.value)} className="rounded-lg border p-2 text-sm"><option value="new">Új</option><option value="contacted">Felkeresve</option><option value="closed">Lezárva</option></select>{status==="closed"&&<button type="button" disabled={pending} onClick={()=>{if(window.confirm("Biztosan végleg törlöd ezt a lezárt visszahíváskérést?"))run(deleteClosedCallback)}} className="rounded-lg border border-red-300 px-3 py-2 text-sm font-bold text-red-700">Lezárt kérés törlése</button>}{error&&<p role="alert" className="text-sm text-red-700">{error}</p>}</div>
}
