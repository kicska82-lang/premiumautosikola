import { progressPercent, type Progress } from "./metrics";

export default function ProgressBars({ progress, category }: { progress: Progress; category: string | null }) {
  if (category !== "B") return <p className="text-xs text-slate-500">Rögzített adatok; a kategória követelményei külön ellenőrizendők.</p>;
  return <div className="space-y-2" aria-label="B kategóriás tájékoztató haladási mutatók">
    <div>
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-slate-600">Tanórák</span>
        <span className="font-bold text-slate-900">{progress.hours} / 29</span>
      </div>
      <div role="progressbar" aria-label="Tanórák tájékoztató haladása" aria-valuenow={progressPercent(progress.hours, 29)} aria-valuemin={0} aria-valuemax={100} className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-amber-400" style={{ width: progressPercent(progress.hours, 29) + "%" }} />
      </div>
    </div>
    <div>
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-slate-600">Kilométer</span>
        <span className="font-bold text-slate-900">{progress.km} / 580</span>
      </div>
      <div role="progressbar" aria-label="Kilométer tájékoztató haladása" aria-valuenow={progressPercent(progress.km, 580)} aria-valuemin={0} aria-valuemax={100} className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-sky-500" style={{ width: progressPercent(progress.km, 580) + "%" }} />
      </div>
    </div>
  </div>;
}
