import { DEFAULT_HOME_COPY, type HomeCopy } from "@/lib/homepage-copy";
import Image from "next/image";
import type { Car } from "@/types/content";
import Link from "next/link";
import { carCoverSrc, isAutomaticTransmission, upcomingEpiq } from "@/lib/car-display";

export default function Cars({ cars,copy=DEFAULT_HOME_COPY }: { cars: Car[];copy?:HomeCopy }) {
  return (
    <section
      id="autok"
      className="relative overflow-hidden py-5"
    >
      <Image src="/images/hero-bg.png" alt="" fill sizes="100vw" className="object-cover object-center" />

      {/* Sötét overlay */}
      <div className="absolute inset-0 bg-[#15203a]/80" />

      <div className="relative z-10 mx-auto max-w-7xl px-6">

        <div className="mb-16 text-center">

          <p className="text-xl font-semibold uppercase tracking-[0.25em] text-amber-400 md:text-2xl">
            {copy.carsBadge}
          </p>

          <h2 className="mt-4 text-3xl font-black text-white md:text-4xl">
            {copy.carsTitle}
          </h2>

          <p className="mx-auto mt-6 max-w-3xl text-lg text-gray-400">
            {copy.carsDescription}
          </p>

        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

          {cars.map((car) => (
            <div
              key={car.id}
              className="group flex min-w-0 flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur transition-all duration-300 hover:-translate-y-2 hover:border-amber-400 hover:shadow-2xl hover:shadow-amber-500/20"
            >
              <div className="relative aspect-[8/5] w-full overflow-hidden">
                <Image src={carCoverSrc(car.image)} alt={`${car.name.trim()} – ${car.instructor} oktatóautója`} fill sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw" className="object-cover" />
              </div>

              <div className="flex flex-1 flex-col items-center p-4 text-center">

                <h3 className="text-xl font-bold text-white">
                  {car.name}
                </h3>

                <p className="mt-2 text-amber-400">
                  {car.instructor}
                </p>

                <div className="mt-4 space-y-2 text-sm text-center text-gray-300">

                  <p>🕹️ {car.transmission}</p>

                  <p>❄️ {car.climate}</p>

                  <p>📚 B kategória</p>

                </div>

              </div>

            </div>
          ))}
          {!cars.some((car) => isAutomaticTransmission(car.transmission)) && (
            <article className="flex min-w-0 flex-col overflow-hidden rounded-3xl border border-amber-400/40 bg-white/5 backdrop-blur">
              <div className="relative aspect-[8/5] w-full overflow-hidden">
                <Image src={upcomingEpiq.image} alt="A tervezett Škoda Epiq – illusztráció" fill sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw" className="object-cover" />
                <span className="absolute bottom-2 right-2 rounded-full bg-black/65 px-2 py-1 text-xs text-white">Illusztráció</span>
              </div>
              <div className="flex flex-1 flex-col items-center p-4 text-center">
                <h3 className="text-xl font-bold text-white">{upcomingEpiq.name}</h3>
                <span className="mt-2 rounded-full bg-amber-400 px-3 py-1 text-xs font-bold uppercase tracking-wide text-slate-950">Hamarosan érkezik</span>
                <p className="mt-4 leading-relaxed text-gray-300">Teljesen elektromos · Automata · B kategória</p>
                <p className="mt-3 text-sm text-gray-300">Az oktatás a jármű érkezése és oktatójárműként való forgalomba állítása után indul.</p>
                <Link href="/kepzesek/b-kategoria-automata" className="mt-4 text-sm font-bold text-amber-300 hover:text-amber-200">Az automata képzés részletei →</Link>
              </div>
            </article>
          )}

        </div>

      </div>
    </section>
  );
}
