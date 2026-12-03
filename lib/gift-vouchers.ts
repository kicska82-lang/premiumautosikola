const budapestDateParts = (value: Date) => Object.fromEntries(
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Budapest",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(value).map(({ type, value: part }) => [type, part]),
) as { year: string; month: string; day: string };

/** One calendar year from invoice issuance, clamped to the last valid day (e.g. Feb 29 → Feb 28). */
export function giftVoucherValidUntil(invoiceIssuedAt: string | Date): string {
  const { year, month, day } = budapestDateParts(new Date(invoiceIssuedAt));
  const targetYear = Number(year) + 1;
  const targetMonth = Number(month);
  const lastDay = new Date(Date.UTC(targetYear, targetMonth, 0)).getUTCDate();
  const targetDay = Math.min(Number(day), lastDay);
  return `${targetYear}-${month}-${String(targetDay).padStart(2, "0")}`;
}

export function isValidGiftVoucherDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T12:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export function formatGiftVoucherDate(value: string): string {
  return new Intl.DateTimeFormat("hu-HU", { dateStyle: "long", timeZone: "UTC" })
    .format(new Date(`${value}T12:00:00Z`)).replace(/\.$/, "");
}

export function budapestToday(): string {
  const { year, month, day } = budapestDateParts(new Date());
  return `${year}-${month}-${day}`;
}
