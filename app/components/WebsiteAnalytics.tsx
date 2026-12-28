"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { analyticsEnabled, dayKey, isMeasuredPath, trafficSource, eventForHref, sessionKey, type TrafficEvent, type TrafficSource } from "@/lib/analytics";
import { useAnalyticsConsent } from "./PrivacyNotice";
type Session={day:string;id:string;source:TrafficSource};
function session():Session|null{
 try{
  const day=dayKey();
  const old=JSON.parse(sessionStorage.getItem(sessionKey)??"null") as Session|null;
  if(old?.day===day&&old.id)return old;
  const fresh={day,id:crypto.randomUUID(),source:trafficSource(document.referrer,location.search)};
  sessionStorage.setItem(sessionKey,JSON.stringify(fresh));return fresh;
 }catch{return null;}
}
function send(path:string,event:TrafficEvent){
 if(!isMeasuredPath(path))return;
 const s=session();if(!s)return;
 const body=JSON.stringify({session:s.id,source:s.source,path,event});
 void fetch("/api/site-analytics",{method:"POST",headers:{"Content-Type":"application/json"},body,keepalive:true,credentials:"same-origin"}).catch(()=>{});
}
export default function WebsiteAnalytics(){
 const path=usePathname();const consent=useAnalyticsConsent();
 useEffect(()=>{
  if(consent!=="accepted"||!analyticsEnabled(process.env.NEXT_PUBLIC_VERCEL_ENV,location.hostname)||!isMeasuredPath(path))return;
  send(path,"page");
  function clicked(e:MouseEvent){
    const target=e.target instanceof Element?e.target.closest("a[href]"):null;
    const event=target?eventForHref(target.getAttribute("href")??""):null;
    if(event)send(path,event);
  }
  document.addEventListener("click",clicked,true);
  return()=>document.removeEventListener("click",clicked,true);
 },[path,consent]);
 return null;
}
