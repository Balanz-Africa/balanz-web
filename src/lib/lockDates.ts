/** Days are written "2027-03-27" and always mean the day in Nigeria (UTC+1 all year). */
const DAY_MS = 24 * 60 * 60 * 1000;

/** Same limits as the server. */
export const LOCK_MIN_DAYS = 7;
export const LOCK_MAX_DAYS = 730;
export const LOCK_MIN_KOBO = 100_00;

export const LOCK_PRESETS = [
  { months: 1, label: "1 month" },
  { months: 3, label: "3 months" },
  { months: 6, label: "6 months" },
  { months: 12, label: "1 year" },
];

const today = () => new Date(Date.now() + 60 * 60 * 1000).toISOString().slice(0, 10);
const atMidnightUtc = (day: string) => Date.parse(`${day}T00:00:00Z`);

export const dayFromToday = (days: number) =>
  new Date(atMidnightUtc(today()) + days * DAY_MS).toISOString().slice(0, 10);

/** The same date some months on, or the month's last day if it has no such date. */
export function monthsFromToday(months: number): string {
  const [year, month, day] = today().split("-").map(Number);
  const lastDay = new Date(Date.UTC(year, month + months, 0)).getUTCDate();
  return new Date(Date.UTC(year, month - 1 + months, Math.min(day, lastDay))).toISOString().slice(0, 10);
}

export const isLockDay = (day: string) =>
  !Number.isNaN(atMidnightUtc(day)) && day >= dayFromToday(LOCK_MIN_DAYS) && day <= dayFromToday(LOCK_MAX_DAYS);

/** "27 March 2027", from a day or from the moment a lock ends. */
export function formatLockDay(value: string): string {
  const at = value.length === 10 ? new Date(`${value}T00:00:00+01:00`) : new Date(value);
  if (Number.isNaN(at.getTime())) return "";
  return at.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Lagos",
  });
}

/** "90 days left", counting Nigerian days. */
export function daysLeft(lockedUntil: string): string {
  const end = new Date(new Date(lockedUntil).getTime() + 60 * 60 * 1000).toISOString().slice(0, 10);
  const days = Math.max(1, Math.round((atMidnightUtc(end) - atMidnightUtc(today())) / DAY_MS));
  return days === 1 ? "1 day left" : `${days} days left`;
}
