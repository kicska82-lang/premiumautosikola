export type BookingQuota = { hours: number; sessions: number };
export type BookingPlan = "standard" | "intensive";
export type BookingLimits = Record<BookingPlan, BookingQuota>;

export const DEFAULT_BOOKING_LIMITS: BookingLimits = {
  standard: { hours: 4, sessions: 3 },
  intensive: { hours: 8, sessions: 4 },
};

export function parseBookingQuota(value: unknown): BookingQuota | null {
  if (!value || typeof value !== "object") return null;
  const { hours, sessions } = value as Partial<BookingQuota>;
  if (typeof hours !== "number" || typeof sessions !== "number" || !Number.isInteger(hours) || !Number.isInteger(sessions) || hours < 1 || hours > 28 || sessions < 1 || sessions > 28) return null;
  return { hours, sessions };
}

export function parseBookingLimits(value: unknown): BookingLimits | null {
  if (!value || typeof value !== "object") return null;
  const limits = value as Partial<BookingLimits>;
  const standard = parseBookingQuota(limits.standard);
  const intensive = parseBookingQuota(limits.intensive);
  return standard && intensive ? { standard, intensive } : null;
}
