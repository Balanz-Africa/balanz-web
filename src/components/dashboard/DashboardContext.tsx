import { createContext, useContext } from "react";
import type { DashSection } from "../../lib/routing";
import type { AccountSummary, Balance, Notice, User } from "../../types/balanz";

/** A trip to Add money because an amount was more than the wallet holds. */
export interface TopUp {
  naira: number;
  /** The page to offer going back to once the money arrives. */
  backTo: { section: DashSection; sub?: string; label: string };
}

/**
 * Everything the dashboard pages share: who's signed in, the wallet balance,
 * linked-account summary, the page-level notice, navigation and an API helper
 * that already carries the token.
 */
export interface DashboardContextValue {
  user: User;
  token: string;
  balance: Balance | null;
  /** Why the balance couldn't be loaded, or "". */
  balanceError: string;
  refreshBalance: () => Promise<void>;
  summary: AccountSummary | null;
  summaryError: string;
  reloadSummary: () => void;
  notify: (notice: Notice | null) => void;
  busy: boolean;
  setBusy: (busy: boolean) => void;
  goTo: (section: DashSection, sub?: string) => void;
  /** Set while Add money is open to cover a shortfall; any other navigation clears it. */
  topUp: TopUp | null;
  startTopUp: (topUp: TopUp) => void;
  /** `request` with the signed-in user's token. */
  api: <T>(path: string, init?: RequestInit) => Promise<T>;
  onSignOut: () => void;
  onVerifyEmail: () => void;
  /** Open the NIN or BVN check. */
  onVerifyId: () => void;
  onForgotPassword: () => void;
}

export const DashboardContext = createContext<DashboardContextValue | null>(null);

export function useDash(): DashboardContextValue {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error("useDash must be used inside <DashboardContext.Provider>");
  return ctx;
}
