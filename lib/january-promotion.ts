import type { Course } from "@/types/content";
import { calculateTrainingCost, formatForints } from "./course-price";

export type Promotion = { enabled:boolean; start:string; end:string; percent:number; title:string; button:string; extra:string };
export const DEFAULT_PROMOTION:Promotion={enabled:true,start:"2027-01-01",end:"2027-01-31",percent:20,title:"Januári nyitási akció",button:"Érdeklődöm az akcióról",extra:""};
export type PromotionState = "upcoming" | "active" | "ended";

export function validCalendarDate(date:string) {
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed=new Date(date+"T12:00:00Z");
  return Number.isFinite(parsed.getTime())&&parsed.toISOString().slice(0,10)===date;
}
export function budapestDate(now = new Date()) {
  const values = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Budapest", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  return ["year","month","day"].map(type => values.find(part=>part.type===type)?.value).join("-");
}
export function promotionState(promotion:Promotion,now = new Date()):PromotionState {
  if(!promotion.enabled) return "ended";
  const date=budapestDate(now);
  return date < promotion.start ? "upcoming" : date <= promotion.end ? "active" : "ended";
}
export function enrollmentDateEligible(date:string,promotion:Promotion=DEFAULT_PROMOTION) {
  return promotion.enabled&&validCalendarDate(date)&&date>=promotion.start&&date<=promotion.end;
}
export function promotionPeriodLabel(promotion:Promotion) {
  const formatter=new Intl.DateTimeFormat("hu-HU",{year:"numeric",month:"long",day:"numeric",timeZone:"UTC"});
  const one=formatter.format(new Date(promotion.start+"T12:00:00Z"));
  if(promotion.start===promotion.end) return one;
  if(promotion.start.slice(0,7)===promotion.end.slice(0,7)) return one.replace(/\.$/,"")+"–"+Number(promotion.end.slice(-2))+".";
  return one+" – "+formatter.format(new Date(promotion.end+"T12:00:00Z"));
}
export function defaultJanuaryDates(promotion:Promotion) {
  return promotion.start===DEFAULT_PROMOTION.start&&promotion.end===DEFAULT_PROMOTION.end;
}
export function promotionEnrollmentLabel(promotion:Promotion) {
  return defaultJanuaryDates(promotion)?"A januárban beiratkozóknak.":promotionPeriodLabel(promotion)+" közötti beiratkozás esetén.";
}
export function discountedTheoryFee(value:string,date:string,promotion:Promotion) {
  if (!enrollmentDateEligible(date,promotion)||!/^\s*\d[\d\s\u00a0]*(?:Ft)?\s*$/i.test(value)) return value;
  const base=Number(value.replace(/\D/g,""));
  return (base-Math.round(base*promotion.percent/100)).toLocaleString("hu-HU").replace(/\u00a0|\u202f/g," ");
}
type Pricing = Pick<Course, "price" | "price_details">;
export function getTheoryAmount(course:Pick<Course,"price_details">):number|null{
  const theory=course.price_details?.find(d=>/^elmélet/i.test(d.label.trim())&&!/vizsga/i.test(d.label));
  if(!theory||!/^\s*\d[\d\s\u00a0]*(?:Ft)?\s*$/i.test(theory.value)) return null;
  const amount=Number(theory.value.replace(/\D/g,""));
  return Number.isSafeInteger(amount)&&amount>0?amount:null;
}
export function theoryDiscount<T extends Pricing>(course:T, now=new Date(),promotion:Promotion=DEFAULT_PROMOTION): { priced:T; discount:number } {
  if(promotionState(promotion,now)!=="active") return {priced:course,discount:0};
  const theory=course.price_details?.find(d=>/^elmélet/i.test(d.label.trim())&&!/vizsga/i.test(d.label));
  const original=getTheoryAmount(course);
  if(!theory||!original) return {priced:course,discount:0};
  const discount=Math.round(original*promotion.percent/100);
  if(!discount) return {priced:course,discount:0};
  const total=calculateTrainingCost(course.price_details,course.price);
  if(total<original) return {priced:course,discount:0};
  return {priced:{...course,price:formatForints(total-discount),price_details:course.price_details!.map(d=>d===theory?{...d,value:formatForints(original-discount)}:d)},discount};
}
// Backward-compatible names for code previously importing the January campaign.
export const januaryPromotionLabel = "2027. január 1–31.";
export function januaryPromotionState(now = new Date()) {return promotionState(DEFAULT_PROMOTION,now);}
export function januaryEnrollmentDate(date:string) {return enrollmentDateEligible(date);}
