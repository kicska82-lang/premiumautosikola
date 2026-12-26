"use client";
import { useState, useTransition } from "react";
import { setMobileBookingPlan } from "./actions";
import { type BookingLimits } from "@/lib/booking-limits";
export default function BookingPlanSelect({userId,plan,limits}:{userId:string;plan:"standard"|"intensive";limits:BookingLimits}){
  const [value,setValue]=useState(plan);
  const [pending,startTransition]=useTransition();
  const [error,setError]=useState("");
  return <label className="text-xs font-bold text-slate-600">Heti foglalási keret<select value={value} disabled={pending} onChange={event=>{
    const next=event.target.value as typeof value;setError("");
    startTransition(async()=>{try{const result=await setMobileBookingPlan(userId,next);if(result.error)setError(result.error);else setValue(result.plan);}catch{setError("A módosítás nem sikerült.");}});
  }} className="ml-1 rounded-lg border border-slate-200 bg-white p-2"><option value="standard">Normál: {limits.standard.hours} / {limits.standard.sessions}</option><option value="intensive">Intenzív: {limits.intensive.hours} / {limits.intensive.sessions}</option></select>{error&&<span role="alert" className="block text-red-700">{error}</span>}</label>;
}
