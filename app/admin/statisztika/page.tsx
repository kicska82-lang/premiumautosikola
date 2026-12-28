import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { demoReport } from "@/lib/analytics-demo";
import { type AnalyticsReport, dayKey } from "@/lib/analytics";
import AnalyticsDashboard from "./AnalyticsDashboard";
export const dynamic="force-dynamic";
export const metadata={title:"Látogatottsági statisztika",robots:{index:false,follow:false}};
export default async function Statistics({searchParams}:{searchParams:Promise<{nap?:string}>}){
 const {supabase}=await requireAdmin();
 const requested=Number((await searchParams).nap);
 const period=[7,30,90].includes(requested)?requested:30;
 const demo=process.env.VERCEL_ENV!=="production";
 if(demo)return <AnalyticsDashboard report={demoReport(period)} period={period} demo applications={Math.round(period/3)} callbacks={Math.round(period/2)}/>;
 let report:AnalyticsReport|null=null,applications:number|null=null,callbacks:number|null=null;
 try{
  const result=await createAdminClient().rpc("site_traffic_report",{p_days:period});
  if(!result.error&&result.data)report=result.data as AnalyticsReport;
 }catch{}
 try{
  const day=new Date(dayKey()+"T12:00:00Z");day.setUTCDate(day.getUTCDate()-period+1);const dayString=day.toISOString().slice(0,10); const offset=new Intl.DateTimeFormat("en-US",{timeZone:"Europe/Budapest",timeZoneName:"longOffset"}).formatToParts(new Date(dayString+"T00:00:00Z")).find(part=>part.type==="timeZoneName")?.value.replace("GMT","")||"+01:00";const start=new Date(dayString+"T00:00:00"+offset);
  const [all,leads]=await Promise.all([
   supabase.from("applications").select("id",{count:"exact",head:true}).gte("created_at",start.toISOString()),
   supabase.from("applications").select("id",{count:"exact",head:true}).gte("created_at",start.toISOString()).eq("application_data->>kind","callback")
  ]);
  if(!leads.error&&leads.count!==null)callbacks=leads.count;
  if(!all.error&&all.count!==null&&callbacks!==null)applications=all.count-callbacks;
 }catch{}
 return <AnalyticsDashboard report={report} period={period} demo={false} applications={applications} callbacks={callbacks}/>;
}
