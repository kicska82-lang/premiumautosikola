import { DEFAULT_HOME_COPY, type HomeCopy } from "@/lib/homepage-copy";
import Image from "next/image";
import Link from "next/link";
import { localImageSrc } from "@/lib/images";
import { isInstructorImagePath } from "@/lib/instructor-images";
import type { Instructor } from "@/types/content";
import InstructorCalendar from "./InstructorCalendar";

export default function Instructors({ instructors,copy=DEFAULT_HOME_COPY }: { instructors: Instructor[];copy?:HomeCopy }) {

  return (
    <section
      id="oktatok"
      className="bg-[#15203a] py-10 text-white md:py-12"
    >
      <div className="mx-auto max-w-7xl px-6">

        <div className="mb-6 text-center md:mb-8">

          <p className="text-xs font-black uppercase tracking-[0.22em] text-amber-400">
            {copy.instructorsBadge}
          </p>

          <h2 className="mt-2 text-3xl font-black md:text-4xl">
            {copy.instructorsTitle}
          </h2>

          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-gray-400 md:text-base">
            {copy.instructorsDescription}
          </p>

        </div>

        <div className="flex flex-wrap justify-center gap-4">

          {instructors.map((item) => (

            <div
              key={item.id}
              className="group flex w-full max-w-sm flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#1d2a49] transition duration-300 hover:-translate-y-1 hover:border-amber-400 hover:shadow-xl hover:shadow-amber-500/15"
            >

              <div className={`relative overflow-hidden bg-gray-800 ${isInstructorImagePath(item.image) ? "aspect-[4/5]" : "h-48"}`}>

                <Image
                  src={localImageSrc(item.image, "/images/torok_tibor.jpg")}
                  alt={item.name}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 25vw"
                  className={`transition duration-500 ${isInstructorImagePath(item.image) ? "object-contain" : "object-cover group-hover:scale-110"}`}
                />

              </div>

              <div className="flex flex-1 flex-col items-center p-5 text-center">

                <h3 className="text-xl font-bold">
                  {item.name}
                </h3>

                {item.experience && <p className="mt-1 text-sm text-gray-400">{item.experience} szakoktatói tapasztalat</p>}
                {item.description && <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-200">{item.description}</p>}

                {item.phone && <a href={`tel:${item.phone.replace(/[^+\d]/g, "")}`} className="mt-2 text-sm font-bold text-amber-200 hover:text-amber-100">{item.phone}</a>}

                <p className="mt-3 flex flex-wrap items-baseline justify-center gap-x-2 text-sm text-gray-300"><span className="text-xs font-semibold uppercase tracking-wider text-amber-300">Oktatott kategóriák:</span>{item.category}</p>

                <Link href={`/oktatok/${item.id}`} className="mt-4 inline-flex w-full items-center justify-center whitespace-nowrap rounded-lg bg-amber-500 px-3 py-2.5 text-xs font-semibold text-black transition hover:bg-amber-400 sm:text-sm">
                  {copy.instructorButton}
                </Link>

              </div>

            </div>

          ))}

        </div>

        <details className="mt-6 rounded-2xl border border-white/10 bg-[#1d2a49] p-4"><summary className="cursor-pointer font-bold text-amber-300">Oktatók heti elérhetőségei</summary><InstructorCalendar instructors={instructors} /></details>

      </div>
    </section>
  );
}
