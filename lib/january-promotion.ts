import type { Course } from "@/types/content";
import { calculateTrainingCost, formatForints } from "./course-price";

const start = Date.parse("2027-01-01T00:00:00+01:00");
const end = Date.parse("2027-02-01T00:00:00+01:00");
export const januaryPromotionLabel = "2027. január 1–31.";
export type PromotionState = "upcoming" | "active" | "ended";

export function januaryPromotionState(now = new Date()): PromotionState {
  return now.getTime() < start ? "upcoming" : now.getTime() < end ? "active" : "ended";
}
export function januaryEnrollmentDate(date: string) {
  return /^2027-01-(?:0[1-9]|[12]\d|3[01])$/.test(date);
}
export function budapestDate(now = new Date()) {
  const values = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Budapest", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  return ["year","month","day"].map(type => values.find(part=>part.type===type)?.value).join("-");
}
type Pricing = Pick<Course, "price" | "price_details">;
export function theoryDiscount<T extends Pricing>(course:T, now=new Date()): { priced:T; discount:number } {
  if(januaryPromotionState(now)!=="active") return {priced:course,discount:0};
  const theory=course.price_details?.find(d=>/^elmélet/i.test(d.label.trim())&&!/vizsga/i.test(d.label));
  if(!theory||!/^\s*\d[\d\s\u00a0]*(?:Ft)?\s*$/i.test(theory.value)) return {priced:course,discount:0};
  const original=Number(theory.value.replace(/\D/g,""));
  const discount=Math.round(original*.2);
  if(!discount) return {priced:course,discount:0};
  const total=calculateTrainingCost(course.price_details,course.price);
  if(total<original) return {priced:course,discount:0};
  return {priced:{...course,price:formatForints(total-discount),price_details:course.price_details!.map(d=>d===theory?{...d,value:formatForints(original-discount)}:d)},discount};
}
