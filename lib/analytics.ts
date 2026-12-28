export const consentKey="premium-statisztika-v1";
export const consentEvent="premium-analytics-consent";
export const sessionKey="premium-analytics-session-v1";
export const sources=["Google","Facebook","Instagram","Egyéb kereső","Egyéb hivatkozás","Közvetlen / ismeretlen"] as const;
export type TrafficSource=typeof sources[number];
export const events=["page","enrollment","callback","phone","email"] as const;
export type TrafficEvent=typeof events[number];
export const fixedPaths=["/","/kepzesek","/arlista","/kreta-ejogsi","/ajandekutalvany","/kepzesi-mutatok","/forgalmi-helyzetek","/jelentkezes","/erdeklodes"] as const;
export function isMeasuredPath(p:string) {return (fixedPaths as readonly string[]).includes(p)||/^\/kepzesek\/[a-z0-9-]{1,70}$/.test(p);}
export function dayKey(date=new Date()) {return new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Budapest",year:"numeric",month:"2-digit",day:"2-digit"}).format(date);}
export function trafficSource(ref:string,query=""):TrafficSource{
 let utm="";try{utm=new URLSearchParams(query).get("utm_source")?.toLowerCase()??"";}catch{}
 if(["google","googleads"].includes(utm))return "Google";
 if(["facebook","fb","meta"].includes(utm))return "Facebook";
 if(["instagram","ig"].includes(utm))return "Instagram";
 if(!ref)return "Közvetlen / ismeretlen";
 try {
  const host=new URL(ref).hostname.toLowerCase();
  if(host==="premiumautosiskola.hu"||host.endsWith(".premiumautosiskola.hu"))return "Közvetlen / ismeretlen";
  if(/(^|\.)google\.[a-z.]+$/.test(host))return "Google";
  if(/(^|\.)facebook\.com$/.test(host)||host==="fb.com")return "Facebook";
  if(/(^|\.)instagram\.com$/.test(host))return "Instagram";
  if(/(^|\.)(bing\.com|duckduckgo\.com|search\.yahoo\.com)$/.test(host))return "Egyéb kereső";
  return "Egyéb hivatkozás";
 } catch {return "Közvetlen / ismeretlen";}
}
export function eventForHref(href:string):TrafficEvent|null{
 if(href.startsWith("tel:"))return "phone";
 if(href.startsWith("mailto:"))return "email";
 try {
  const url=new URL(href,"https://www.premiumautosiskola.hu");
  if(!["www.premiumautosiskola.hu","premiumautosiskola.hu"].includes(url.hostname))return null;
  if(url.pathname==="/online-jelentkezes"||url.pathname==="/jelentkezes")return "enrollment";
  if(url.pathname==="/erdeklodes")return "callback";
 }catch{}
 return null;
}
export function analyticsEnabled(env:string|undefined, hostname:string){return env==="production"&&["premiumautosiskola.hu","www.premiumautosiskola.hu"].includes(hostname);}
export type AnalyticsReport={visits:number;pageViews:number;enrollment:number;callback:number;phone:number;email:number;days:{day:string;visits:number;pageViews:number}[];pages:{path:string;views:number}[];sources:{source:string;visits:number}[]};
