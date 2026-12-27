export type Screen =
  | "landing"
  | "download"
  | "signin"
  | "signup"
  | "verify-email"
  | "verify-id"
  | "forgot-password"
  | "reset-password"
  | "dashboard"
  | "privacy"
  | "terms"
  | "delete-account"
  | "unsubscribe"
  | "contact"
  | "design-system";

export interface User {
  email: string;
  displayName?: string;
  isVerified?: boolean;
  verificationLevel?: string;
}

/** GET /funding/account. 'off' while Balanz isn't giving permanent numbers out. */
export interface AccountNumber {
  status: "off" | "needs_id" | "creating" | "ready";
  accountNumber?: string;
  accountName?: string | null;
  bankName?: string | null;
}

/** Answer to a passed NIN or BVN check. */
export interface IdCheckResult {
  tier: string;
}

/** Somewhere Mono can send a BVN code: "phone", "alternate_phone" or "email". */
export interface BvnCodeMethod {
  method: string;
  hint: string;
}

export interface AuthPayload {
  user: User;
  tokens: {
    accessToken: string;
    refreshToken: string;
  };
}

export interface Balance {
  balanceFormatted: string;
  balanceMinor: number;
  isFrozen: boolean;
  /** False until the user sets a transaction PIN in the app. */
  isPinSet?: boolean;
}

// ── Shapes below mirror balanzz/src/store/{wallet,savings}.store.ts, which call
// the same endpoints. Amounts in kobo unless the name says Naira. ─────────────

/** GET /wallet/transactions — one ledger entry. */
export interface WalletTx {
  id: string;
  reference: string;
  type: string;
  amountFormatted: string;
  amountMinor: number;
  balanceAfterFormatted: string;
  description: string;
  createdAt: string;
}

/** POST /wallet/transfer receipt. */
export interface TransferReceipt {
  reference: string;
  amountFormatted: string;
  recipientName?: string;
  recipientEmail?: string;
  newBalanceFormatted: string;
  completedAt: string;
}

export interface Bank {
  code: string;
  name: string;
}

/** GET /payouts/recipients: bank accounts paid before. */
export interface BankRecipient {
  bankCode: string;
  bankName: string | null;
  accountNumber: string;
  accountName: string;
}

/** GET /wallet/recipients: Balanz users paid before. */
export interface BalanzRecipient {
  email: string;
  displayName: string | null;
}

/** POST /payouts/resolve */
export interface ResolvedAccount {
  bankCode: string;
  bankName: string | null;
  accountNumber: string;
  accountName: string;
}

/** A bank withdrawal. Starts "processing"; settles later by webhook. */
export interface Payout {
  id: string;
  reference: string;
  amountMinor: number;
  amountFormatted: string;
  /** Our withdrawal fee on top of the amount; 0 for the day's free ones. */
  feeMinor?: number;
  feeFormatted?: string;
  /** The government's charge, on top too; 0 when it doesn't apply. */
  stampDutyMinor?: number;
  stampDutyFormatted?: string;
  status: "processing" | "success" | "failed";
  /** Flutterwave has accepted it; the bank may still be confirming. */
  sent?: boolean;
  bankCode: string;
  bankName: string | null;
  accountNumber: string;
  accountName: string | null;
  createdAt: string;
}

/** GET /payouts/fee: what the next bank withdrawal costs on top of the amount. */
export interface PayoutFeeQuote {
  feeMinor: number;
  feeFormatted: string;
  freeLeftToday: number;
  freePerDay: number;
  standardFeeMinor: number;
  standardFeeFormatted: string;
  /** The government's charge from stampDutyFromMinor up; 0 while it's off. */
  stampDutyMinor?: number;
  stampDutyFromMinor?: number;
}

export interface SavingsGoal {
  id: string;
  name: string;
  icon: string | null;
  targetMinor: number;
  targetFormatted: string;
  savedMinor: number;
  savedFormatted: string;
  remainingFormatted: string;
  progress: number; // 0..1
  isCompleted: boolean;
  targetDate: string | null;
  /** Set for locked money: the moment it goes back to the wallet. */
  lockedUntil?: string | null;
  /** False once that moment has come. */
  isLocked?: boolean;
}

export interface SavingsSummary {
  count: number;
  totalSavedFormatted: string;
  lockedMinor?: number;
  lockedFormatted?: string;
  totalTargetFormatted: string;
}

/** GET /data/orders and /airtime/orders — one VTU purchase. */
export interface VtuOrder {
  id: string;
  reference: string;
  network: string;
  recipientPhone: string;
  amountFormatted: string;
  status: string; // created | pending | success | refunding | refunded | failed
  createdAt: string;
  variationCode?: string;
}

/** Owner of a meter or smartcard, from POST /bills/.../verify. */
export interface BillCustomer {
  customerName: string;
  address?: string;
  currentBouquet?: string;
  dueDate?: string;
}

/** An electricity, TV or exam PIN payment (GET /bills/orders, POST /bills/.../orders). */
export interface BillOrder {
  id: string;
  reference: string;
  category: "electricity" | "tv" | "exam";
  serviceId: string;
  productName: string;
  customerNumber: string;
  customerName?: string | null;
  amountFormatted: string;
  status: string;
  /** The electricity token, or the exam PIN. */
  token?: string | null;
  units?: string | null;
  /** Goes with a WAEC PIN. */
  serial?: string | null;
  failureReason?: string | null;
  createdAt: string;
}

/** A TV package or a kind of exam PIN, at a fixed price. */
export interface BillPlan {
  variationCode: string;
  name: string;
  amountNaira: number;
}

/** GET /transactions/recent — a transaction from a linked bank (raw row). */
export interface BankTransaction {
  id: string;
  account_id: string;
  posted_at: string;
  amount_minor: number; // negative = money out
  description: string;
  merchant?: string;
}

/** A bank account linked through Mono (GET /accounts/summary). Amounts in kobo. */
export interface LinkedAccount {
  id: string;
  accountName: string;
  accountNumber: string; // masked
  bankName: string;
  balance: number;
  currency: string;
  lastSyncedAt?: string;
}

export interface AccountSummary {
  totalBalance: number; // kobo, linked accounts only
  currency: string;
  accounts: LinkedAccount[];
  lastUpdated: string;
}

/** A dashboard message. `tone` decides the colour and icon. */
export interface Notice {
  text: string;
  tone: "success" | "error" | "info";
}

export interface DataPlan {
  variationCode: string;
  name: string;
  amountNaira: number;
  validity?: string;
}
