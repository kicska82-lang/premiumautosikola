import {calculateTrainingCost,formatForints} from "@/lib/course-price";
import {defaultJanuaryDates,promotionPeriodLabel} from "@/lib/january-promotion";
import Link from "next/link";
import Footer from "@/app/components/Footer";
import Header from "@/app/components/Header";
import { getPublicContent } from "@/lib/content";
import ApplicationForm from "./ApplicationForm";
export const dynamic="force-dynamic";

export default async function ApplicationPage({ searchParams }: { searchParams: Promise<{ course?: string }> }) {
  const [content, { course }] = await Promise.all([getPublicContent(), searchParams]);
  return <><Header /><main className="min-h-screen bg-[#15203a] pb-24 pt-32 text-white"><div className="mx-auto max-w-5xl px-6"><p className="text-xl font-semibold uppercase tracking-[0.25em] text-amber-400">Online jelentkezés</p><h1 className="mt-4 text-4xl font-black md:text-5xl">Indulj el a jogosítvány felé</h1><p className="mt-5 max-w-3xl text-lg leading-8 text-slate-300">Töltsd ki az űrlapot néhány perc alatt. A kiválasztott képzés díját a jelentkezéseddel együtt rögzítjük.</p><p className="mt-5 rounded-xl border border-amber-400/30 bg-amber-400/5 p-4 text-sm text-slate-200">Még csak tájékozódsz? <Link href="/erdeklodes" className="font-bold text-amber-300 underline">Kérj rövid, kötelezettségmentes visszahívást.</Link></p>{content.promotionState==="active"&&<p className="mt-5 rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-200">{defaultJanuaryDates(content.homepage.promotion)?"Január 1–31-i":promotionPeriodLabel(content.homepage.promotion)+" közötti"} beiratkozás esetén {content.homepage.promotion.percent}% kedvezmény a fizetős elméleti képzés díjából. A gyakorlati és vizsgadíjak nem változnak. A kedvezményt a képzési szerződésben rögzítjük.</p>}<div className="mt-8"><ApplicationForm courses={content.courses.map(({ id, title, price, price_details }) => ({ id, title, price:formatForints(calculateTrainingCost(price_details,price)) }))} initialCourseId={course} /></div></div></main><Footer settings={content.settings} /></>;
}
