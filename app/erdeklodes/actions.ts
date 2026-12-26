"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const schema=z.object({
  name:z.string().trim().min(2).max(100),
  phone:z.string().trim().min(7).max(25).regex(/^\+?[0-9 ()-]+$/).refine(value=>value.replace(/\D/g,"").length>=7&&value.replace(/\D/g,"").length<=15),
  course:z.string().min(1).max(80),
  privacy_consent:z.literal("on"),
  honeypot:z.string().max(200).optional(),
});
const special:Record<string,string>={kreta:"KRÉTA eJogsi – gyakorlati képzés",transfer:"Átjelentkezés másik autósiskolából",installment:"Részletfizetési lehetőség",undecided:"Még nem döntöttem"};
export async function submitCallback(formData:FormData){
  if(formData.get("honeypot")) return {ok:true};
  const parsed=schema.safeParse(Object.fromEntries(formData.entries()));
  if(!parsed.success) return {ok:false,message:"Kérjük, ellenőrizd a nevet, telefonszámot és a hozzájárulást."};
  const data=parsed.data;
  const supabase=await createClient();
  let title:string|undefined=Object.hasOwn(special,data.course)?special[data.course]:undefined;
  let courseId:string|null=null;
  if(!title){
    if(!z.string().uuid().safeParse(data.course).success) return {ok:false,message:"Válassz elérhető képzést vagy a Még nem döntöttem lehetőséget."};
    const {data:course,error}=await supabase.from("courses").select("id,title").eq("id",data.course).eq("status","published").maybeSingle();
    if(error||!course) return {ok:false,message:"A képzés jelenleg nem elérhető, válassz másikat."};
    courseId=course.id;title=course.title;
  }
  // Existing admin-only applications table; marked separately as non-binding enquiry.
  const {error}=await supabase.from("applications").insert({
    course_id:courseId,course_title:title,committed_price:"Nincs díjrögzítés",
    application_data:{kind:"callback",name:data.name,phone:data.phone},
    privacy_consent:true,privacy_consent_at:new Date().toISOString(),
  });
  if(error) return {ok:false,message:"A visszahíváskérés mentése nem sikerült. Kérjük, próbáld újra, vagy hívj minket telefonon."};
  return {ok:true};
}
