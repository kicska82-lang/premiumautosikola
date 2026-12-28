import { dayKey, type AnalyticsReport } from "@/lib/analytics";
export function demoReport(n:number):AnalyticsReport{
 const today=new Date();
 const days=Array.from({length:n},(_,i)=>{
 const d=new Date(today);d.setDate(d.getDate()-n+1+i);
 const visits=i===n-1?18:(i*17+13)%30+4;
 return {day:dayKey(d),visits,pageViews:visits*2+(i*3)%8};});
 const visits=days.reduce((a,b)=>a+b.visits,0),pageViews=days.reduce((a,b)=>a+b.pageViews,0);
 const google=Math.round(visits*.42),facebook=Math.round(visits*.32),direct=visits-google-facebook;
 const root=Math.round(pageViews*.4),b=Math.round(pageViews*.27),kreta=Math.round(pageViews*.18);
 return {visits,pageViews,enrollment:Math.round(visits*.08),callback:Math.round(visits*.035),phone:Math.round(visits*.06),email:Math.round(visits*.02),days,pages:[{path:"/",views:root},{path:"/kepzesek/b-kategoria",views:b},{path:"/kreta-ejogsi",views:kreta},{path:"/kepzesek/b-kategoria-automata",views:pageViews-root-b-kreta}],sources:[{source:"Google",visits:google},{source:"Facebook",visits:facebook},{source:"Közvetlen / ismeretlen",visits:direct}]};
}
