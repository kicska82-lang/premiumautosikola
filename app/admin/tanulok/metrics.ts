export type LessonSummary = {
  lesson_type: string;
  lesson_hours: number;
  start_odometer: number;
  end_odometer: number;
  started_at: string;
};

export type Progress = {
  hours: number;
  km: number;
  sessions: number;
  lastLesson: string | null;
  byType: Record<string, { hours: number; km: number; sessions: number }>;
};

export const CATEGORY_OPTIONS = ["B", "AM", "A1", "A2", "A"] as const;

export function emptyProgress(): Progress {
  return { hours: 0, km: 0, sessions: 0, lastLesson: null, byType: {} };
}

export function addLesson(progress: Progress, lesson: LessonSummary) {
  const hours = Math.max(0, Number(lesson.lesson_hours) || 0);
  const km = Math.max(0, (Number(lesson.end_odometer) || 0) - (Number(lesson.start_odometer) || 0));
  progress.hours += hours;
  progress.km += km;
  progress.sessions += 1;
  if (!progress.lastLesson || Date.parse(lesson.started_at) > Date.parse(progress.lastLesson)) {
    progress.lastLesson = lesson.started_at;
  }
  const type = lesson.lesson_type;
  const breakdown = progress.byType[type] ?? { hours: 0, km: 0, sessions: 0 };
  breakdown.hours += hours;
  breakdown.km += km;
  breakdown.sessions += 1;
  progress.byType[type] = breakdown;
}

export function summarizeLessons(lessons: LessonSummary[]): Progress {
  return lessons.reduce((progress, lesson) => {
    addLesson(progress, lesson);
    return progress;
  }, emptyProgress());
}

const dateTimeFormat = new Intl.DateTimeFormat("hu-HU", {
  timeZone: "Europe/Budapest", dateStyle: "medium", timeStyle: "short",
});
const dateFormat = new Intl.DateTimeFormat("hu-HU", {
  timeZone: "Europe/Budapest", dateStyle: "medium",
});
export function formatLessonDate(value: string | null, withTime = false): string {
  if (!value || !Number.isFinite(Date.parse(value))) return "—";
  return (withTime ? dateTimeFormat : dateFormat).format(new Date(value));
}
export function normalizeSearch(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("hu-HU").trim();
}
export function progressPercent(value: number, target: number): number {
  return Math.min(100, Math.max(0, Math.round((value / target) * 100)));
}

export type StudentOverview = {
  key: string;
  name: string;
  contractNumber: string | null;
  contractStatus: "active" | "cancelled" | "test";
  category: string | null;
  profileId: string | null;
  isActive: boolean;
  premiumActive: boolean;
  isTest: boolean;
  plan: "standard" | "intensive" | null;
  instructorNames: string[];
  instructorIds: string[];
  progress: Progress;
};
