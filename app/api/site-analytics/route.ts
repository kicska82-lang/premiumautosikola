import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { analyticsEnabled, events, sources, isMeasuredPath } from "@/lib/analytics";
import { createAdminClient } from "@/lib/supabase/admin";
const payload=z.object({session:z.string().uuid(),source:z.enum(sources),path:z.string().max(85).refine(isMeasuredPath),event:z.enum(events)}).strict();
export async function POST(req:NextRequest){
 const host=req.nextUrl.hostname;
 if(!analyticsEnabled(process.env.VERCEL_ENV,host))return new NextResponse(null,{status:204});
 if(req.headers.get("origin")!==req.nextUrl.origin||req.headers.get("sec-fetch-site")==="cross-site")return new NextResponse(null,{status:403});
 if(!req.headers.get("content-type")?.startsWith("application/json")||Number(req.headers.get("content-length")??0)>1024)return new NextResponse(null,{status:400});
 if(/bot|crawler|spider|headless|curl|wget/i.test(req.headers.get("user-agent")??""))return new NextResponse(null,{status:204});
 let data:unknown;try{const raw=await req.text();if(raw.length>1024)return new NextResponse(null,{status:400});data=JSON.parse(raw);}catch{return new NextResponse(null,{status:400});}
 const result=payload.safeParse(data);if(!result.success)return new NextResponse(null,{status:400});
 const {session,source,path,event}=result.data;
 try{
  const {error}=await createAdminClient().rpc("record_site_traffic",{p_session:session,p_source:source,p_path:path,p_event:event});
  if(error)return new NextResponse(null,{status:503});
 }catch{return new NextResponse(null,{status:503});}
 return new NextResponse(null,{status:204});
}
