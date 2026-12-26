import type { IconName } from "../components/site/Icon";

const naira = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" });

/** 1845000 → "₦18,450.00" */
export const formatKobo = (kobo: number) => naira.format(kobo / 100);

/** "just now", "5 min ago", "3 h ago", "2 days ago" — for "Synced …" labels. */
export function timeAgo(iso?: string | null): string | null {
  if (!iso) return null;
  const then = Date.parse(iso);
  if (Number.isNaN(then)) return null;
  const mins = Math.max(0, Math.round((Date.now() - then) / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

/** "28 Nov, 14:05" (or "28 Nov 2025" for other years). */
export function formatDate(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const sameYear = d.getFullYear() === new Date().getFullYear();
  return d.toLocaleString("en-NG", {
    day: "numeric",
    month: "short",
    ...(sameYear ? { hour: "2-digit", minute: "2-digit" } : { year: "numeric" }),
  });
}

/** Naira text input → kobo, or null if it isn't a positive amount with ≤ 2 decimals. */
export function nairaToKobo(input: string): number | null {
  const n = Number(input.replace(/,/g, "").trim());
  if (!Number.isFinite(n) || n <= 0) return null;
  const kobo = Math.round(n * 100);
  return Math.abs(n * 100 - kobo) < 1e-6 ? kobo : null;
}

/** 299000 → "₦2,990", or "₦2,990.50" when there is kobo to show. */
export const formatNaira = (kobo: number) =>
  kobo % 100 === 0 ? formatKobo(kobo).replace(/\.00$/, "") : formatKobo(kobo);

/** The government's stamp duty: `kobo` on every payment of `fromKobo` or more. */
export interface StampDuty {
  kobo: number;
  fromKobo: number;
}

export const stampDutyOn = (amountKobo: number | null, duty?: StampDuty) =>
  duty && amountKobo !== null && amountKobo >= duty.fromKobo ? duty.kobo : 0;

/** The smallest top-up Add money accepts. */
const MIN_TOP_UP_KOBO = 100_00;

/**
 * Compares a typed amount with what's available. An unknown balance (not
 * loaded yet) never blocks anyone: the server still has the final say.
 */
export function checkAmount(amountKobo: number | null, availableKobo: number | undefined, feeKobo = 0, duty?: StampDuty) {
  if (availableKobo === undefined) return { isOver: false, shortKobo: 0, maxKobo: 0, topUpKobo: 0 };
  const chargesKobo = feeKobo + stampDutyOn(amountKobo, duty);
  const shortKobo = amountKobo ? Math.max(0, amountKobo + chargesKobo - availableKobo) : 0;
  let maxKobo = Math.max(0, availableKobo - feeKobo);
  if (duty && maxKobo >= duty.fromKobo) {
    // Not quite enough for the duty: the most is then the naira just below it.
    maxKobo = Math.max(maxKobo - duty.kobo, duty.fromKobo - 100);
  }
  return {
    isOver: shortKobo > 0,
    /** How much is missing, fee and stamp duty included. */
    shortKobo,
    /** The most that can go out once the fee and stamp duty are paid. */
    maxKobo,
    /** What to add to cover the gap: whole naira, never under the minimum. */
    topUpKobo: Math.max(MIN_TOP_UP_KOBO, Math.ceil(shortKobo / 100) * 100),
  };
}

export type TxDirection = "in" | "out" | "neutral";

/**
 * Wallet ledger entry types (wallet_transactions.type in balanz-backend) →
 * how to show them. Unknown types fall back to the entry's description.
 */
const TX_TYPES: Record<string, { label: string; icon: IconName; direction: TxDirection }> = {
  funding: { label: "Wallet funded", icon: "plus", direction: "in" },
  fund: { label: "Wallet funded", icon: "plus", direction: "in" },
  transfer_in: { label: "Received", icon: "arrowDownLeft", direction: "in" },
  transfer_out: { label: "Sent", icon: "send", direction: "out" },
  transfer_reversal: { label: "Transfer reversed", icon: "undo", direction: "in" },
  withdrawal: { label: "Withdrawal to bank", icon: "bank", direction: "out" },
  reversal: { label: "Reversal", icon: "undo", direction: "in" },
  fee: { label: "Bank transfer fee", icon: "receipt", direction: "out" },
  savings_fund: { label: "Moved to savings", icon: "goal", direction: "out" },
  savings_withdraw: { label: "From savings", icon: "goal", direction: "in" },
  savings_reversal: { label: "Savings reversed", icon: "undo", direction: "in" },
  data_purchase: { label: "Data", icon: "signal", direction: "out" },
  data_refund: { label: "Data refund", icon: "undo", direction: "in" },
  airtime_purchase: { label: "Airtime", icon: "phone", direction: "out" },
  airtime_refund: { label: "Airtime refund", icon: "undo", direction: "in" },
  bill_purchase: { label: "Bill payment", icon: "bolt", direction: "out" },
  bill_refund: { label: "Bill refund", icon: "undo", direction: "in" },
  referral_reward: { label: "Referral reward", icon: "gift", direction: "in" },
};

export function describeTx(type: string, description?: string) {
  const known = TX_TYPES[type];
  if (known) {
    const isTv = type === "bill_purchase" && /dstv|gotv|startimes|showmax/i.test(description ?? "");
    if (type === "bill_purchase" && /^(waec|jamb)\b/i.test(description ?? "")) {
      return { ...known, label: "Exam PIN", icon: "book" as IconName, detail: description ?? "" };
    }
    if (type === "fee" && description?.startsWith("Stamp duty")) {
      return { ...known, label: "Stamp duty", detail: "Government charge" };
    }
    return { ...known, icon: isTv ? ("tv" as IconName) : known.icon, detail: description ?? "" };
  }
  return {
    label: description || type.replace(/_/g, " "),
    icon: "wallet" as IconName,
    direction: "neutral" as TxDirection,
    detail: "",
  };
}

/** Signed display amount: "+₦5,000.00" / "−₦500.00". */
export function signedAmount(formatted: string, direction: TxDirection): string {
  if (direction === "in") return `+${formatted}`;
  if (direction === "out") return `−${formatted}`;
  return formatted;
}

/** VTU order status → chip class + label. */
export function orderStatus(status: string): { cls: string; label: string } {
  switch (status) {
    case "success":
      return { cls: "s-status-success", label: "Successful" };
    case "refunded":
      return { cls: "s-status-failed", label: "Refunded" };
    case "failed":
      return { cls: "s-status-failed", label: "Failed" };
    default:
      return { cls: "s-status-pending", label: "Processing" };
  }
}

export const NETWORKS = [
  { id: "mtn", label: "MTN" },
  { id: "airtel", label: "Airtel" },
  { id: "glo", label: "Glo" },
  { id: "9mobile", label: "9mobile" },
] as const;

export const networkLabel = (id: string) => NETWORKS.find((n) => n.id === id)?.label ?? id;

/** "0803 123 4567" → "08031234567" */
export const cleanPhone = (phone: string) => phone.replace(/[\s-]/g, "");
