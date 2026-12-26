import "server-only";
import {getHomepageSettings} from "./homepage-settings";
import {getTheoryAmount,discountedTheoryFee} from "./january-promotion";
import {courseSlug} from "./course-details";
import {createPublicClient} from "./supabase/public";
import type {Course} from "@/types/content";

export const CONTRACT_CATEGORIES=["B","AM","A1","A2","A"] as const;
export type ContractCategory=typeof CONTRACT_CATEGORIES[number];

export async function getContractTheoryPricing(){
  const [settings,{data,error}]=await Promise.all([
    getHomepageSettings(true),
    createPublicClient().from("courses").select("title,price_details").eq("status","published"),
  ]);
  if(error||!data)throw new Error("Az aktuális képzési díjak nem ellenőrizhetők.");
  const fees:Partial<Record<ContractCategory,string>>={};
  for(const category of CONTRACT_CATEGORIES){
    const row=(data as Pick<Course,"title"|"price_details">[]).find(c=>courseSlug(c)===category.toLowerCase()+"-kategoria");
    const amount=row?getTheoryAmount(row):null;
    if(amount!==null)fees[category]=String(amount).replace(/\B(?=(\d{3})+(?!\d))/g," ");
  }
  return {promotion:settings.promotion,fees};
}
export function contractTheoryFee(data:Awaited<ReturnType<typeof getContractTheoryPricing>>,category:ContractCategory,date:string){
  const base=data.fees[category];
  if(base===undefined)throw new Error("Ehhez a kategóriához nincs ellenőrzött elméleti alapdíj. A díjat kézzel kell megadni.");
  return discountedTheoryFee(base,date,data.promotion);
}
