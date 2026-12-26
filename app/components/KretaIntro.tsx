import { DEFAULT_HOME_COPY, type HomeCopy } from "@/lib/homepage-copy";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Phone, ShieldCheck } from "lucide-react";

export default function KretaIntro({ home = false,copy=DEFAULT_HOME_COPY,image="/images/kreta-ejogsi-utmutato-igazolassal-v3.webp",phone="+36302352597" }: { home?: boolean;copy?:HomeCopy;image?:string;phone?:string }) {
  const Heading = home ? "h2" : "h1";
  return (
    <section id={home ? "kreta-ejogsi" : undefined} className={home ? "relative isolate scroll-mt-28 overflow-hidden bg-[#0b1426] py-8 text-white sm:py-12" : "relative order-1 pb-7 pt-4 sm:pb-9 sm:pt-6"}>
          <div className="pointer-events-none absolute inset-x-0 -top-32 h-[640px] bg-[radial-gradient(circle_at_50%_0%,rgba(245,190,42,.2),transparent_62%)]" />
          <div className="relative mx-auto grid max-w-5xl items-center gap-5 px-5 lg:grid-cols-[.9fr_1.1fr]">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-300/10 px-4 py-2 text-xs font-black uppercase tracking-[.18em] text-amber-300">
                <BadgeCheck className="h-4 w-4" /> {copy.kretaBadge}
              </p>
              <Heading className="mt-4 text-3xl font-black leading-[1.08] tracking-tight sm:text-4xl">
                {copy.kretaTitle}
                <span className="mt-2 block text-amber-300">{copy.kretaAccent}</span>
              </Heading>
              <p className="mt-4 max-w-2xl leading-7 text-slate-300">
                {copy.kretaDescription}
              </p>
              <p className="mt-4 flex items-center gap-2 text-sm font-black text-amber-300"><ShieldCheck className="h-5 w-5 shrink-0" /> {copy.kretaTrust}</p>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <Link href={home ? "/kreta-ejogsi" : "/erdeklodes?course=kreta"} className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3 font-black text-slate-950 transition hover:bg-amber-300">
                  {home ? copy.kretaMore : copy.kretaInterest} <ArrowRight className="h-5 w-5" />
                </Link>
                <a href={"tel:"+phone} className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3 font-bold transition hover:border-amber-300 hover:text-amber-300">
                  <Phone className="h-5 w-5" /> {copy.kretaHelp}
                </a>
              </div>
            </div>
            <figure className="overflow-hidden rounded-2xl border border-white/15 bg-white/5 shadow-xl shadow-black/30">
              <div className="relative aspect-[3/2]">
                <Image src={image} alt={image.includes("utmutato")?"Tanuló a KRÉTA Képzési igazolással megkezdi a gyakorlati vezetést Nyíregyházán":"KRÉTA eJogsi útmutató képe"} fill priority={!home} sizes="(max-width: 1024px) 100vw, 55vw" className="object-cover" />
              </div>
              <figcaption className="border-t border-white/10 px-5 py-3 text-xs text-slate-400">{image.includes("utmutato")?"Szemléltető, AI-támogatással készült illusztráció.":"KRÉTA Tudásbázis – szemléltető útmutató."}</figcaption>
            </figure>
          </div>
        </section>
  );
}
