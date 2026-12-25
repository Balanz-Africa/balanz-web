// Sample data for the illustrations and the phone demo, not claims. Logos only
// identify the bank, as in the app: never add wording that suggests a
// partnership. All can be linked through Mono. Amounts are in naira.
export type AccountId = "gtbank" | "kuda" | "access" | "wallet";

export interface SampleAccount {
  id: AccountId;
  name: string;
  meta: string;
  /** Bank logo in /public. The wallet has none and shows an icon. */
  logo?: string;
}

export const SAMPLE_ACCOUNTS: SampleAccount[] = [
  { id: "gtbank", name: "GTBank", meta: "••4512 · Synced", logo: "/banks/gtbank.png" },
  { id: "kuda", name: "Kuda", meta: "••0921 · Synced", logo: "/banks/kuda.png" },
  { id: "access", name: "Access Bank", meta: "••7733 · Synced", logo: "/banks/access.png" },
  { id: "wallet", name: "Balanz wallet", meta: "Ready to spend" },
];

export type Amounts = Record<AccountId, number>;

export const SAMPLE_AMOUNTS: Amounts = {
  gtbank: 212_450,
  kuda: 155_300,
  access: 100_000,
  wallet: 18_450,
};

export const total = (amounts: Amounts) =>
  Object.values(amounts).reduce((sum, amount) => sum + amount, 0);

/** ₦18,450, or ₦18,450.00 with `kobo`. */
export const naira = (value: number, kobo = false) =>
  `₦${value.toLocaleString("en-NG", {
    minimumFractionDigits: kobo ? 2 : 0,
    maximumFractionDigits: kobo ? 2 : 0,
  })}`;
