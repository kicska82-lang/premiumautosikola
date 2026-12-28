import { notFound } from "next/navigation";
import AnalyticsDashboard from "../admin/statisztika/AnalyticsDashboard";
import { demoReport } from "@/lib/analytics-demo";
export const dynamic="force-dynamic";
export const metadata={title:"Statisztika – tesztelőnézet",robots:{index:false,follow:false}};
export default async function Demo({searchParams}:{searchParams:Promise<{nap?:string}>}){
 if(process.env.VERCEL_ENV!=="preview")notFound();
 const requested=Number((await searchParams).nap);const period=[7,30,90].includes(requested)?requested:30;
 return <main className="min-h-screen bg-slate-100 p-4 sm:p-8"><AnalyticsDashboard report={demoReport(period)} period={period} demo applications={Math.round(period/3)} callbacks={Math.round(period/2)} linkBase="/statisztika-demo"/></main>;
}
