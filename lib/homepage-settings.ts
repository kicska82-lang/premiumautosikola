import "server-only";
import { createPublicClient } from "@/lib/supabase/public";
import { type Promotion, DEFAULT_PROMOTION,validCalendarDate } from "./january-promotion";
import { type HomeCopy, DEFAULT_HOME_COPY,DEFAULT_KRETA_IMAGE,DEFAULT_KRETA_PHONE,KRETA_IMAGES,homeCopy } from "./homepage-copy";

export interface HomepageSettings {
  copy:HomeCopy;
  promotion:Promotion;
  kretaImage:string;
  kretaPhone:string;
}

export const HOMEPAGE_SELECT="copy,kreta_image,kreta_phone,promotion_enabled,promotion_start,promotion_end,promotion_percent,promotion_title,promotion_button,promotion_extra";
export const DEFAULT_HOMEPAGE:HomepageSettings={copy:DEFAULT_HOME_COPY,promotion:DEFAULT_PROMOTION,kretaImage:DEFAULT_KRETA_IMAGE,kretaPhone:DEFAULT_KRETA_PHONE};

export function parseHomepageSettings(value:unknown):HomepageSettings|null{
  if(!value||typeof value!=="object")return null;
  const v=value as Record<string,unknown>;
  if(typeof v.promotion_enabled!=="boolean"||typeof v.promotion_start!=="string"||typeof v.promotion_end!=="string"||!validCalendarDate(v.promotion_start)||!validCalendarDate(v.promotion_end)||v.promotion_start>v.promotion_end||typeof v.promotion_percent!=="number"||!Number.isInteger(v.promotion_percent)||v.promotion_percent<1||v.promotion_percent>100||typeof v.promotion_title!=="string"||!v.promotion_title.trim()||typeof v.promotion_button!=="string"||!v.promotion_button.trim()||typeof v.promotion_extra!=="string")return null;
  return {copy:homeCopy(v.copy),kretaImage:KRETA_IMAGES.includes(v.kreta_image as typeof KRETA_IMAGES[number])?String(v.kreta_image):DEFAULT_KRETA_IMAGE,kretaPhone:typeof v.kreta_phone==="string"&&/^\+[0-9]{7,15}$/.test(v.kreta_phone)?v.kreta_phone:DEFAULT_KRETA_PHONE,
    promotion:{enabled:v.promotion_enabled,start:v.promotion_start,end:v.promotion_end,percent:v.promotion_percent,title:v.promotion_title,button:v.promotion_button,extra:v.promotion_extra}};
}

export async function getHomepageSettings(strict=false):Promise<HomepageSettings> {
  try {
  const {data,error}=await createPublicClient().from("homepage_settings").select(HOMEPAGE_SELECT).eq("id","main").maybeSingle();
  const settings=parseHomepageSettings(data);
  if(!error&&settings) return settings;
  // A régi, migráció előtti előnézetben az eddig jóváhagyott akció látható.
  if(!strict&&(error?.code==="PGRST205"||error?.code==="42P01"))return DEFAULT_HOMEPAGE;
  } catch { /* use safe fallback or fail closed below */ }
  if(strict) throw new Error("Az aktuális akciós feltételek átmenetileg nem ellenőrizhetők. Kérjük, próbáld újra később.");
  // Outage must not publish a stale promotion once a configurable campaign exists.
  return {...DEFAULT_HOMEPAGE,promotion:{...DEFAULT_PROMOTION,enabled:false}};
}
