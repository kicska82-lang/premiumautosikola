import { redirect } from "next/navigation";
import { createPublicClient } from "@/lib/supabase/public";
import { z } from "zod";
export const dynamic = "force-dynamic";
export default async function OnlineEnrollment({searchParams}:{searchParams:Promise<{course?:string}>}){
  const {course}=await searchParams;
  const fallback="/jelentkezes"+(z.string().uuid().safeParse(course).success?"?course="+encodeURIComponent(course!):"");
  let configured:string|undefined;
  try {
    const {data}=await createPublicClient().from("hero").select("primary_button_link").eq("is_active",true).limit(1).maybeSingle();
    configured=data?.primary_button_link?.trim();
  } catch { /* the internal public enrolment page remains available */ }
  // An authorized school admin controls the destination; URL parameters never control it.
  if(configured && !configured.startsWith("/")){
    let target: URL | undefined;
    try{target=new URL(configured)}catch{/* fallback */}
    if(target?.protocol==="https:"&&!target.username&&!target.password && !["premiumautosiskola.hu","www.premiumautosiskola.hu","premiumautosikola.vercel.app"].includes(target.hostname)) redirect(target.href);
  }
  redirect(fallback);
}
