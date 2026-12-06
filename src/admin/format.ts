/** Display helpers shared by the admin views. */

export function formatDate(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
}

/** "4m", "2h 5m", "3d 1h" — compact age for ops tables. */
export function formatAge(minutes: number): string {
  if (!Number.isFinite(minutes) || minutes < 1) return "<1m";
  if (minutes < 60) return `${Math.floor(minutes)}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ${Math.floor(minutes % 60)}m`;
  return `${Math.floor(hours / 24)}d ${hours % 24}h`;
}

export function minutesSince(iso: string): number {
  return (Date.now() - new Date(iso).getTime()) / 60000;
}

/** "₦1,250" from kobo; whole naira unless there are kobo to show. */
export function formatNairaMinor(kobo: number): string {
  const naira = kobo / 100;
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: Number.isInteger(naira) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(naira);
}

/** "₦12.5K" for chart axes. */
export function formatNairaCompact(kobo: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(kobo / 100);
}

/** "30 Nov" from a YYYY-MM-DD week start (no timezone shift). */
export function formatWeek(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  return Number.isNaN(date.getTime())
    ? isoDate
    : date.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
}

export function formatPercent(share: number): string {
  return `${Math.round(share * 100)}%`;
}
