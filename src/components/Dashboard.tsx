import { useCallback, useEffect, useMemo, useState } from "react";
import "../site.css";
import { request } from "../lib/api";
import type { DashRoute, DashSection } from "../lib/routing";
import type { AccountSummary, Balance, Notice, User } from "../types/balanz";
import { AccountsPage } from "./dashboard/AccountsPage";
import { DashboardContext, type DashboardContextValue, type TopUp } from "./dashboard/DashboardContext";
import { DashboardShell } from "./dashboard/DashboardShell";
import { HomePage } from "./dashboard/HomePage";
import { PayPage } from "./dashboard/PayPage";
import { SavingsPage } from "./dashboard/SavingsPage";
import { SettingsPage } from "./dashboard/SettingsPage";
import { WalletPage } from "./dashboard/WalletPage";

interface DashboardProps {
  user: User;
  token: string;
  route: DashRoute;
  balance: Balance | null;
  balanceError: string;
  notice: Notice | null;
  busy: boolean;
  onNavigate: (section: DashSection, sub?: string) => void;
  onSignOut: () => void;
  onBalanceChange: (balance: Balance) => void;
  onNotice: (notice: Notice | null) => void;
  onBusyChange: (busy: boolean) => void;
  onVerifyEmail: () => void;
  onVerifyId: () => void;
  onForgotPassword: () => void;
}

const TITLES: Record<DashSection, { title: string; kicker?: string }> = {
  home: { title: "Your money", kicker: "Overview" },
  accounts: { title: "Accounts", kicker: "Linked banks" },
  wallet: { title: "Wallet", kicker: "Balanz wallet" },
  pay: { title: "Pay", kicker: "Data, airtime and bills" },
  savings: { title: "Savings", kicker: "Goals" },
  settings: { title: "Settings", kicker: "Account" },
};

/**
 * The signed-in web app: a shell (sidebar / bottom tabs) around one page per
 * section. Shared data lives in DashboardContext; each page loads its own.
 */
export function Dashboard({
  user,
  token,
  route,
  balance,
  balanceError,
  notice,
  busy,
  onNavigate,
  onSignOut,
  onBalanceChange,
  onNotice,
  onBusyChange,
  onVerifyEmail,
  onVerifyId,
  onForgotPassword,
}: DashboardProps) {
  const [summary, setSummary] = useState<AccountSummary | null>(null);
  const [summaryError, setSummaryError] = useState("");
  const [summaryRetryKey, setSummaryRetryKey] = useState(0);
  const [topUp, setTopUp] = useState<TopUp | null>(null);

  // Stable per token so page loaders don't refetch on every render.
  const api = useCallback(
    <T,>(path: string, init: RequestInit = {}) => request<T>(path, init, token),
    [token],
  );

  // Linked bank accounts (read-only, via Mono); shared by Home and Accounts.
  useEffect(() => {
    let outdated = false;
    setSummaryError("");
    api<AccountSummary>("/accounts/summary")
      .then((data) => {
        if (outdated) return;
        setSummary(data);
        setSummaryError("");
      })
      .catch((error) => {
        if (outdated) return;
        setSummaryError(error instanceof Error ? error.message : "Could not load your linked accounts");
      });
    return () => {
      outdated = true;
    };
  }, [api, summaryRetryKey]);

  const refreshBalance = useCallback(async () => {
    onBalanceChange(await api<Balance>("/wallet/balance"));
  }, [api, onBalanceChange]);

  const goTo = useCallback(
    (section: DashSection, sub?: string) => {
      onNotice(null);
      setTopUp(null);
      onNavigate(section, sub);
    },
    [onNavigate, onNotice],
  );

  const startTopUp = useCallback(
    (next: TopUp) => {
      goTo("wallet");
      setTopUp(next);
    },
    [goTo],
  );

  const ctx = useMemo<DashboardContextValue>(
    () => ({
      user,
      token,
      balance,
      balanceError,
      refreshBalance,
      summary,
      summaryError,
      reloadSummary: () => setSummaryRetryKey((k) => k + 1),
      notify: onNotice,
      busy,
      setBusy: onBusyChange,
      goTo,
      topUp,
      startTopUp,
      api,
      onSignOut,
      onVerifyEmail,
      onVerifyId,
      onForgotPassword,
    }),
    [user, token, balance, balanceError, refreshBalance, summary, summaryError, onNotice, busy, onBusyChange, goTo, topUp, startTopUp, api, onSignOut, onVerifyEmail, onVerifyId, onForgotPassword],
  );

  const { section, sub } = route;
  const firstName = user.displayName?.trim().split(/\s+/)[0];
  const page =
    section === "accounts" ? (
      <AccountsPage />
    ) : section === "wallet" ? (
      <WalletPage sub={sub} />
    ) : section === "pay" ? (
      <PayPage sub={sub} />
    ) : section === "savings" ? (
      <SavingsPage />
    ) : section === "settings" ? (
      <SettingsPage />
    ) : (
      <HomePage />
    );

  return (
    <DashboardContext.Provider value={ctx}>
      <DashboardShell
        section={section}
        notice={notice}
        kicker={TITLES[section].kicker}
        title={section === "home" && firstName ? `Hi, ${firstName}.` : TITLES[section].title}
      >
        {page}
      </DashboardShell>
    </DashboardContext.Provider>
  );
}
