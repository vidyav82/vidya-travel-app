/**
 * Date helpers that work on ISO dates ("2026-12-18") in UTC, so the result
 * never shifts with the computer's time zone.
 */

const DAY_MS = 24 * 60 * 60 * 1000;

function toUtc(isoDate: string) {
  return Date.parse(`${isoDate}T00:00:00Z`);
}

/** Today's date in India, as an ISO date. */
export function todayInIndia() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
}

/** Number of days in the trip, counting both the first and last day. */
export function tripDays(startDate: string, endDate: string) {
  return Math.round((toUtc(endDate) - toUtc(startDate)) / DAY_MS) + 1;
}

/** Every date of the trip, in order. */
export function datesBetween(startDate: string, endDate: string) {
  const days = tripDays(startDate, endDate);
  return Array.from({ length: Math.max(days, 0) }, (_, i) =>
    new Date(toUtc(startDate) + i * DAY_MS).toISOString().slice(0, 10),
  );
}

/** The distinct months (1 to 12) the trip touches, in order. */
export function monthsBetween(startDate: string, endDate: string) {
  const months = datesBetween(startDate, endDate).map((date) => Number(date.slice(5, 7)));
  return [...new Set(months)];
}

const dayMonthYear = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const dayMonth = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
const weekdayDayMonth = new Intl.DateTimeFormat("en-IN", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

/** "18–21 Dec 2026", or "30 Dec 2026 – 2 Jan 2027" across months. */
export function formatDateRange(startDate: string, endDate: string) {
  const start = new Date(toUtc(startDate));
  const end = new Date(toUtc(endDate));
  if (startDate === endDate) return dayMonthYear.format(start);
  if (startDate.slice(0, 7) === endDate.slice(0, 7)) {
    return `${start.getUTCDate()}–${dayMonthYear.format(end)}`;
  }
  if (startDate.slice(0, 4) === endDate.slice(0, 4)) {
    return `${dayMonth.format(start)} – ${dayMonthYear.format(end)}`;
  }
  return `${dayMonthYear.format(start)} – ${dayMonthYear.format(end)}`;
}

/** "Fri, 18 Dec" */
export function formatDay(isoDate: string) {
  return weekdayDayMonth.format(new Date(toUtc(isoDate)));
}

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function monthName(month: number) {
  return MONTH_NAMES[month - 1] ?? "";
}

/** "Dec 2026" from "2026-12" (the lastChecked format). */
export function formatChecked(yearMonth: string) {
  const [year, month] = yearMonth.split("-").map(Number);
  return `${MONTH_NAMES[month - 1]?.slice(0, 3) ?? ""} ${year}`;
}
