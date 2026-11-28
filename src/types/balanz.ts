export type Screen =
  | "landing"
  | "download"
  | "signin"
  | "signup"
  | "verify-email"
  | "forgot-password"
  | "reset-password"
  | "dashboard"
  | "privacy"
  | "terms"
  | "delete-account"
  | "design-system";

export interface User {
  email: string;
  displayName?: string;
  isVerified?: boolean;
  verificationLevel?: string;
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
