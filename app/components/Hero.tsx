import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpenCheck, CalendarDays, CheckCircle2, GraduationCap, Wallet } from "lucide-react";
import type { Course, HeroContent } from "@/types/content";
import { courseSlug } from "@/lib/course-details";

export default function Hero({ hero, courses }: { hero: HeroContent | null; courses: Course[] }) {
  const standard = courses.find((course) => courseSlug(course) === "b-kategoria");
  const hourlyRate = standard?.price_details?.find((item) => /járműkezelési/i.test(item.label))?.value.split("×").at(-1)?.trim();
  const background = hero?.background_image;
  const image = !background || ["/images/hero-bg.png", "/images/nyiregyhaza-hosok-tere.png", "/images/nyiregyhaza-premium-hero.webp"].includes(background)
    ? "/images/premium-nyiregyhaza-hero-logo-nelkul.webp" : background;
  const oldHero = !hero || /vezess a sikerhez/i.test(hero.title);
  const title = oldHero ? "Nálunk a saját tempódban" : hero.title;
  const accent = oldHero ? "tanulhatsz vezetni." : hero.accent_title;
  const description = oldHero ? "Türelmes oktatók, személyre szabott képzés, átlátható díjak. Veled vagyunk az első órától az önálló vezetésig." : hero.description.replace(/Vezess nálunk 30 órát[^!\n]*!/giu, "").trim();
  const amount = Number(hourlyRate?.replace(/[^0-9]/g, "")) || 0;
  return <section id="fooldal" className="relative isolate overflow-hidden bg-[#0a1124] text-white">
    <Image src={image} alt="" fill priority sizes="100vw" className="-z-30 object-cover object-[72%_center] sm:object-center" />
    <div className="absolute inset-0 -z-20 bg-gradient-to-r from-[#0a1124]/95 via-[#0a1124]/85 to-[#0a1124]/20" />
    <div className="absolute inset-0 -z-20 bg-gradient-to-t from-[#0a1124] via-[#0a1124]/20 to-transparent" />
    <div className="mx-auto max-w-7xl px-6 pb-8 pt-28 sm:px-8 sm:pb-10 md:pt-40">
      <div className="max-w-3xl">
        <p className="mb-4 text-xs font-extrabold uppercase tracking-[.25em] text-amber-300">{hero?.badge ?? "Nyíregyháza"} · Prémium Autósiskola</p>
        <h1 className="text-[1.8rem] font-black leading-[1.15] tracking-tight sm:text-4xl lg:text-[2.75rem]">{title}<br/><span className="text-amber-400">{accent}</span></h1>
        <p className="mt-5 max-w-xl text-base leading-7 text-slate-100 sm:text-lg sm:leading-8">{description}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/#kepzesek" className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3.5 text-sm font-black text-slate-950 transition hover:bg-amber-300">Árak és képzések <ArrowRight className="h-4 w-4"/></Link>
          <Link href="/online-jelentkezes" className="rounded-xl border border-amber-300/70 bg-[#0d162d]/75 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-amber-400 hover:text-slate-950">Online jelentkezés</Link>
          <Link href="/erdeklodes" className="rounded-xl border border-white/25 bg-[#0d162d]/75 px-5 py-3.5 text-sm font-bold text-white hover:border-amber-300">Érdeklődöm</Link>
        </div>
        <Link href="/tanuloi-felulet" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-slate-200 underline decoration-white/40 underline-offset-4 hover:text-amber-300">Már a tanulónk vagy? Belépés <ArrowRight className="h-4 w-4"/></Link>
      </div>
      <aside className="mt-6 flex flex-col gap-3 rounded-2xl border border-cyan-300/45 bg-gradient-to-r from-[#103650]/95 to-[#12314b]/90 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-5 sm:p-5">
        <div className="flex items-start gap-3"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-cyan-300/15 text-cyan-200"><GraduationCap className="h-7 w-7"/></span><div><p className="text-[11px] font-black uppercase tracking-widest text-cyan-200">KRÉTA eJogsi tanulóknak</p><h2 className="mt-1 text-lg font-black text-white sm:text-xl">Megvan a KRESZ-vizsgád? Folytasd nálunk a vezetést!</h2><p className="mt-1 text-xs leading-5 text-slate-200 sm:text-sm">Kedvező óradíjakkal, rejtett költségek nélkül. Segítünk az átlépésben.</p></div></div>
        <div className="flex shrink-0 flex-wrap gap-2 sm:justify-end"><Link href="/erdeklodes?course=kreta" className="inline-flex items-center gap-2 rounded-xl bg-cyan-300 px-4 py-3 text-sm font-black text-slate-950 hover:bg-cyan-200">KRÉTA jelentkezés <ArrowRight className="h-4 w-4"/></Link><Link href="/kreta-ejogsi" className="inline-flex items-center rounded-xl border border-cyan-200/50 px-4 py-3 text-sm font-bold text-white hover:bg-cyan-300/15">Útmutató</Link></div>
      </aside>
      <div className="mt-5 grid grid-cols-2 gap-2 rounded-2xl border border-white/15 bg-[#111b32]/90 p-3 lg:grid-cols-4 sm:gap-0 sm:p-4">
        {[{Icon:CheckCircle2,title:amount && hourlyRate ? hourlyRate+"/óra" : "Átlátható díjak",desc:"Normál B kategóriás gyakorlati óradíj"},{Icon:BookOpenCheck,title:"Saját tanulói felület",desc:"A képzés része, külön díj nélkül"},{Icon:CalendarDays,title:"Rugalmas időpontok",desc:"Az oktatóddal egyeztetve"},{Icon:Wallet,title:"Részletfizetés",desc:"Egyénileg egyeztetett ütemezés"}].map(({Icon,title,desc})=><div key={title} className="flex flex-col items-start gap-2 px-2 py-2 sm:flex-row sm:items-center sm:gap-3 sm:border-r sm:border-white/10 sm:px-4 sm:last:border-0"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-400/10 text-amber-300"><Icon className="h-5 w-5"/></span><div><p className="font-black text-amber-300">{title}</p><p className="mt-0.5 text-xs text-slate-300">{desc}</p></div></div>)}
      </div>
    </div>
  </section>;
}
