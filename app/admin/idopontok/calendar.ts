export const BOOKING_STATUSES = ["pending", "approved", "proposed", "declined", "cancelled"] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];
export type Booking = {
  id: string;
  student_user_id: string;
  instructor_user_id: string;
  starts_at: string;
  requested_at: string;
  lesson_hours: number;
  status: BookingStatus;
  is_test: boolean;
};

export const statusLabel: Record<BookingStatus, string> = {
  pending: "Oktatói jóváhagyásra vár",
  approved: "Jóváhagyva",
  proposed: "Tanulói válaszra vár",
  declined: "Elutasítva",
  cancelled: "Lemondva",
};

export const statusStyle: Record<BookingStatus, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-900",
  approved: "border-emerald-200 bg-emerald-50 text-emerald-900",
  proposed: "border-blue-200 bg-blue-50 text-blue-900",
  declined: "border-slate-200 bg-slate-50 text-slate-600",
  cancelled: "border-slate-200 bg-slate-50 text-slate-600",
};

export function budapestNow(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Budapest", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  }).formatToParts(now);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}:${values.second}`;
}

// The database stores Budapest wall-clock timestamps, not UTC instants. UTC is
// deliberately used here only for arithmetic on the ISO date labels, avoiding DST.
export function addDays(day: string, delta: number) {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + delta);
  return date.toISOString().slice(0, 10);
}

export function isDateLabel(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < "2000-01-01" || value > "2099-12-31") return false;
  const date = new Date(`${value}T12:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function mondayOf(day: string) {
  const weekday = new Date(`${day}T12:00:00Z`).getUTCDay();
  return addDays(day, -(weekday + 6) % 7);
}

export function dateLabel(day: string, options: Intl.DateTimeFormatOptions = { year: "numeric", month: "short", day: "numeric" }) {
  return new Intl.DateTimeFormat("hu-HU", { ...options, timeZone: "UTC" }).format(new Date(`${day}T12:00:00Z`));
}

export function clockLabel(timestamp: string) {
  return timestamp.slice(11, 16);
}

export function endClock(timestamp: string, hours: number) {
  const [hour, minute] = clockLabel(timestamp).split(":").map(Number);
  const end = (hour * 60 + minute + hours * 50) % (24 * 60);
  return `${String(Math.floor(end / 60)).padStart(2, "0")}:${String(end % 60).padStart(2, "0")}`;
}

export function statusIs(value: string): value is BookingStatus {
  return (BOOKING_STATUSES as readonly string[]).includes(value);
}

export function isAwaiting(booking: Booking, localNow: string) {
  return (booking.status === "pending" || booking.status === "proposed") && booking.starts_at > localNow;
}
