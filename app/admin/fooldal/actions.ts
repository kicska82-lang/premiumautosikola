"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { HOME_COPY_GROUPS, KRETA_IMAGES, type HomeCopyKey } from "@/lib/homepage-copy";
import { validCalendarDate } from "@/lib/january-promotion";
import { HOMEPAGE_SELECT, parseHomepageSettings } from "@/lib/homepage-settings";

function read(form:FormData,key:string,max:number,optional=false){
  const value=form.get(key);
  if(typeof value!=="string"||value.length>max||(!optional&&!value.trim()))throw new Error("Ellenőrizd a kitöltött mezőket: "+key);
  return value.trim();
}
export async function saveHomepage(form:FormData){
  const {supabase}=await requireAdmin();
  const copy:Partial<Record<HomeCopyKey,string>>={};
  for(const g of HOME_COPY_GROUPS)for(const [key] of g.fields)copy[key]=read(form,key,1800);
  const image=read(form,"kreta_image",200),phone=read(form,"kreta_phone",40).replace(/[\s()-]/g,"");
  if(!KRETA_IMAGES.includes(image as typeof KRETA_IMAGES[number])||!/^\+[0-9]{7,15}$/.test(phone))throw new Error("A KRÉTA-kép és a nemzetközi telefonszám ellenőrzése szükséges.");
  const enabled=form.get("promotion_enabled")==="on",start=read(form,"promotion_start",10),end=read(form,"promotion_end",10),percent=Number(read(form,"promotion_percent",3));
  if(!validCalendarDate(start)||!validCalendarDate(end)||start>end||!Number.isInteger(percent)||percent<1||percent>100)throw new Error("Az akció kezdete és vége legyen érvényes dátum, a kedvezmény 1–100%.");
  const {data,error}=await supabase.from("homepage_settings").select(HOMEPAGE_SELECT).eq("id","main").single();
  const current=parseHomepageSettings(data);
  if(error||!current)throw new Error("Az aktuális beállításokat nem sikerült beolvasni. A mentés nem történt meg.");
  if((current.promotion.enabled!==enabled||current.promotion.start!==start||current.promotion.end!==end||current.promotion.percent!==percent)&&form.get("confirm_promotion_change")!=="on")throw new Error("A kedvezmény feltételeinek módosításához jelöld be a megerősítést. A korábban díjrögzített jelentkezéseket változatlanul kell kezelni.");
  const {data:saved,error:saveError}=await supabase.from("homepage_settings").update({copy,kreta_image:image,kreta_phone:phone,promotion_enabled:enabled,promotion_start:start,promotion_end:end,promotion_percent:percent,promotion_title:read(form,"promotion_title",140),promotion_button:read(form,"promotion_button",100),promotion_extra:read(form,"promotion_extra",1000,true)}).eq("id","main").select("id").single();
  if(saveError||!saved)throw new Error("A főoldal mentése nem sikerült.");
  revalidatePath("/","layout");
  return {ok:true};
}
