import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import "../site.css";
import { ApiError, request } from "../lib/api";
import type { AccountSummary, Balance, DataPlan, Notice, User } from "../types/balanz";
import { BtnArrow, Icon, type IconName } from "./site/Icon";

interface DashboardProps {
  user: User;
  token: string;
  balance: Balance | null;
  notice: Notice | null;
  busy: boolean;
  onSignOut: () => void;
  onBalanceChange: (balance: Balance) => void;
  onNotice: (notice: Notice | null) => void;
  onBusyChange: (busy: boolean) => void;
  onVerifyEmail: () => void;
  onForgotPassword: () => void;
}

const NETWORKS = [
  { id: "mtn", label: "MTN" },
  { id: "airtel", label: "Airtel" },
  { id: "glo", label: "Glo" },
  { id: "9mobile", label: "9mobile" },
];

const NOTICE_STYLE: Record<Notice["tone"], { className: string; icon: IconName }> = {
  success: { className: "s-alert ap-alert-success", icon: "check" },
  error: { className: "s-alert ap-alert-error", icon: "alert" },
  info: { className: "s-alert", icon: "info" },
};

const naira = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" });
const formatKobo = (kobo: number) => naira.format(kobo / 100);

/** "just now", "5 min ago", "3 h ago", "2 days ago" — for "Synced …" labels. */
function timeAgo(iso?: string): string | null {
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

interface TransferDetails {
  reference: string;
  amount: number;
  accountNumber: string;
  bankName?: string;
  expiresAt?: string;
}

/** Where a pending wallet funding stands, as far as the dashboard knows. */
type FundState = "waiting" | "success" | "failed" | "expired";

// Live funding check: same backend call the mobile app polls
// (POST /funding/verify/:reference — idempotent, credits if the webhook is late).
const FAST_POLL_MS = 6_000; // first two minutes: most transfers land here
const FAST_POLL_WINDOW_MS = 120_000;
const SLOW_POLL_MS = 30_000; // then until the temporary account expires

function formatCountdown(expiresAt: string | undefined, nowMs: number): string | null {
  if (!expiresAt) return null;
  const left = Date.parse(expiresAt) - nowMs;
  if (Number.isNaN(left) || left <= 0) return null;
  const totalSec = Math.floor(left / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function TileHead({ icon, title, body }: { icon: IconName; title: string; body: string }) {
  return (
    <div className="ap-tile-head">
      <span className="ap-icon-well">
        <Icon name={icon} size={18} />
      </span>
      <div>
        <h3>{title}</h3>
        <p className="s-caption">{body}</p>
      </div>
    </div>
  );
}

export function Dashboard({
  user,
  token,
  balance,
  notice,
  busy,
  onSignOut,
  onBalanceChange,
  onNotice,
  onBusyChange,
  onVerifyEmail,
  onForgotPassword,
}: DashboardProps) {
  const [amount, setAmount] = useState("");
  const [transfer, setTransfer] = useState<TransferDetails | null>(null);
  const [copied, setCopied] = useState(false);
  const [fundState, setFundState] = useState<FundState>("waiting");
  const [funded, setFunded] = useState<{ amount: string; newBalance?: string } | null>(null);
  const [checking, setChecking] = useState(false);
  const [checkMsg, setCheckMsg] = useState("");
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [network, setNetwork] = useState("mtn");
  const [phone, setPhone] = useState("");
  const [plans, setPlans] = useState<DataPlan[]>([]);
  const [plansAreStale, setPlansAreStale] = useState(false);
  const [plansLoading, setPlansLoading] = useState(true);
  const [planError, setPlanError] = useState("");
  const [plansRetryKey, setPlansRetryKey] = useState(0);
  const [summary, setSummary] = useState<AccountSummary | null>(null);
  const [summaryError, setSummaryError] = useState("");
  const [summaryRetryKey, setSummaryRetryKey] = useState(0);

  // Linked bank accounts (read-only, via Mono). Linking itself happens in the app.
  // `stale` drops a response that arrives after a newer request started.
  useEffect(() => {
    let stale = false;
    setSummaryError("");
    request<AccountSummary>("/accounts/summary", {}, token)
      .then((data) => {
        if (stale) return;
        setSummary(data);
        setSummaryError("");
      })
      .catch((error) => {
        if (stale) return;
        setSummaryError(
          error instanceof Error ? error.message : "Could not load your linked accounts",
        );
      });
    return () => {
      stale = true;
    };
  }, [token, summaryRetryKey]);

  // Purchases happen far below the notice; bring it into view when it changes.
  const noticeRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (notice) noticeRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [notice]);

  const refreshBalance = async () =>
    onBalanceChange(await request<Balance>("/wallet/balance", {}, token));

  useEffect(() => {
    // Switching networks quickly must not show the previous network's plans.
    let outdated = false;
    setPlanError("");
    setPlans([]);
    setPlansAreStale(false);
    setPlansLoading(true);
    request<{ plans: DataPlan[]; stale: boolean }>(
      `/data/plans/${network}`,
      {},
      token,
    )
      .then((catalog) => {
        if (outdated) return;
        setPlans(catalog.plans);
        setPlansAreStale(catalog.stale);
        setPlansLoading(false);
      })
      .catch((error) => {
        if (outdated) return;
        setPlanError(
          error instanceof Error ? error.message : "Could not load plans",
        );
        setPlansLoading(false);
      });
    return () => {
      outdated = true;
    };
  }, [network, token, plansRetryKey]);

  const fund = async (event: FormEvent) => {
    event.preventDefault();
    onBusyChange(true);
    onNotice(null);
    setTransfer(null);
    setCopied(false);
    setFundState("waiting");
    setFunded(null);
    setCheckMsg("");
    try {
      const data = await request<{
        reference: string;
        virtualAccount: { accountNumber: string; bankName?: string; expiresAt?: string };
      }>(
        "/funding/initialize",
        {
          method: "POST",
          body: JSON.stringify({
            amountKobo: Math.round(Number(amount) * 100),
          }),
        },
        token,
      );
      setTransfer({
        reference: data.reference,
        amount: Number(amount),
        accountNumber: data.virtualAccount.accountNumber,
        bankName: data.virtualAccount.bankName,
        expiresAt: data.virtualAccount.expiresAt,
      });
    } catch (error) {
      onNotice({
        tone: "error",
        text:
          error instanceof Error
            ? error.message
            : "Funding could not be initialized",
      });
    } finally {
      onBusyChange(false);
    }
  };

  // ── Live funding feedback ────────────────────────────────────────────────
  const verifyInFlight = useRef(false);

  /** Ask the backend whether the transfer landed. Safe to repeat (idempotent). */
  const verifyFunding = async (silent: boolean) => {
    if (!transfer || fundState !== "waiting" || verifyInFlight.current) return;
    verifyInFlight.current = true;
    if (!silent) {
      setChecking(true);
      setCheckMsg("");
    }
    try {
      const result = await request<{
        status: "success" | "pending" | "failed";
        amountFormatted?: string;
        newBalanceFormatted?: string;
      }>(`/funding/verify/${transfer.reference}`, { method: "POST", body: "{}" }, token);
      if (result.status === "success") {
        setFunded({
          amount: result.amountFormatted ?? formatKobo(transfer.amount * 100),
          newBalance: result.newBalanceFormatted,
        });
        setFundState("success");
        refreshBalance().catch(() => undefined);
      } else if (result.status === "failed") {
        setFundState("failed");
      } else if (!silent) {
        setCheckMsg("No payment yet. Bank transfers can take a few minutes; we'll keep checking.");
      }
    } catch (error) {
      if (!silent) {
        setCheckMsg(error instanceof Error ? error.message : "Couldn't check right now. We'll keep trying.");
      }
    } finally {
      verifyInFlight.current = false;
      if (!silent) setChecking(false);
    }
  };
  // The poller below always calls the latest version of verifyFunding.
  const verifyRef = useRef(verifyFunding);
  verifyRef.current = verifyFunding;

  // Poll while waiting: fast at first, then slower until the account expires.
  // Paused while the tab is hidden; checks straight away when it comes back
  // (e.g. after paying in a bank app).
  useEffect(() => {
    if (!transfer || fundState !== "waiting") return;
    const startedAt = Date.now();
    const expiresAtMs = transfer.expiresAt ? Date.parse(transfer.expiresAt) : NaN;
    let timer: number | undefined;

    const tick = () => {
      if (!Number.isNaN(expiresAtMs) && Date.now() > expiresAtMs) {
        // One last check in case it landed right at the end.
        void verifyRef.current(true).finally(() =>
          setFundState((state) => (state === "waiting" ? "expired" : state)),
        );
        return;
      }
      if (document.visibilityState === "visible") void verifyRef.current(true);
      const elapsed = Date.now() - startedAt;
      timer = window.setTimeout(tick, elapsed < FAST_POLL_WINDOW_MS ? FAST_POLL_MS : SLOW_POLL_MS);
    };
    timer = window.setTimeout(tick, FAST_POLL_MS);

    const onVisible = () => {
      if (document.visibilityState === "visible") void verifyRef.current(true);
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [transfer, fundState]);

  // Expiry countdown, ticking once a second while waiting.
  useEffect(() => {
    if (!transfer?.expiresAt || fundState !== "waiting") return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [transfer, fundState]);

  const resetFunding = () => {
    setTransfer(null);
    setFundState("waiting");
    setFunded(null);
    setCheckMsg("");
    setAmount("");
  };

  const copyAccount = async () => {
    if (!transfer) return;
    try {
      await navigator.clipboard.writeText(transfer.accountNumber);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  // ── Data purchase: pick a plan → confirm with PIN → POST /data/orders ──────
  // The backend requires the 4-digit transaction PIN on every purchase.
  const [confirmPlan, setConfirmPlan] = useState<DataPlan | null>(null);
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState("");
  // One key per purchase attempt; kept across a network failure so a retry
  // can't buy twice, renewed after any answer from the server.
  const purchaseKey = useRef("");
  const recipient = phone.replace(/[\s-]/g, "");

  const openConfirm = (plan: DataPlan) => {
    setConfirmPlan(plan);
    setPin("");
    setPinError("");
    purchaseKey.current = crypto.randomUUID();
    onNotice(null);
  };

  const closeConfirm = () => {
    setConfirmPlan(null);
    setPin("");
    setPinError("");
  };

  const buy = async (event: FormEvent) => {
    event.preventDefault();
    if (!confirmPlan || pin.length !== 4) return;
    onBusyChange(true);
    setPinError("");
    try {
      const data = await request<{ status: string; amountFormatted: string }>(
        "/data/orders",
        {
          method: "POST",
          body: JSON.stringify({
            network,
            variationCode: confirmPlan.variationCode,
            phone: recipient,
            pin,
            idempotencyKey: purchaseKey.current,
          }),
        },
        token,
      );
      closeConfirm();
      onNotice(
        data.status === "success"
          ? { tone: "success", text: `Data purchase successful for ${data.amountFormatted}.` }
          : {
              tone: "info",
              text: `Purchase is ${data.status}. We will update it when the provider responds.`,
            },
      );
      await refreshBalance();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Data purchase failed";
      if (error instanceof ApiError) {
        purchaseKey.current = crypto.randomUUID(); // the server answered; a new attempt is a new purchase
        if (error.code === "INVALID_PIN") {
          setPin("");
          setPinError(message);
          return;
        }
      }
      closeConfirm();
      onNotice({
        tone: "error",
        text:
          error instanceof ApiError && error.code === "PIN_NOT_SET"
            ? "Set your transaction PIN in the Balanz app first (Profile → Transaction PIN), then try again."
            : message,
      });
    } finally {
      onBusyChange(false);
    }
  };

  const noticeStyle = notice ? NOTICE_STYLE[notice.tone] : null;
  const linkedCount = summary?.accounts.length ?? 0;
  const walletKobo = balance?.balanceMinor ?? 0;
  // One total for everything: linked banks + Balanz wallet. Until the summary
  // arrives (or if it fails) show the wallet alone rather than a wrong total.
  const allMoney =
    summary && balance ? formatKobo(summary.totalBalance + walletKobo) : balance?.balanceFormatted ?? "—";
  const allMoneyCaption = summary
    ? linkedCount > 0
      ? `Across ${linkedCount} linked account${linkedCount === 1 ? "" : "s"} and your Balanz wallet`
      : "Your Balanz wallet. Link your banks in the app to see them here too."
    : "Your Balanz wallet";
  const firstName = user.displayName?.trim().split(/\s+/)[0];

  return (
    <div className="ap">
      <header className="sh">
        <div className="sh-bar">
          <a className="sh-brand" href="/" aria-label="Balanz home">
            <img src="/icon.png" alt="" />
            Balanz
          </a>
          <div className="ap-bar-user">
            <span className="s-caption">{user.email}</span>
            <button type="button" className="s-btn s-btn-ghost" onClick={onSignOut}>
              <Icon name="logOut" size={18} />
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="ap-dash">
        <div className="container">
          <div className="ap-dash-head">
            <span className="s-kicker">Your money</span>
            <h1>{firstName ? `Hi, ${firstName}.` : "Welcome back."}</h1>
          </div>

          <section className="ap-balance" aria-label="All your money">
            <div>
              <small>All your money</small>
              <strong>{allMoney}</strong>
              <small className="ap-balance-caption">{allMoneyCaption}</small>
            </div>
            <div className="ap-balance-side">
              {balance?.isFrozen ? (
                <span className="s-status s-status-failed">Wallet frozen</span>
              ) : user.isVerified ? (
                <span className="s-status s-status-success">Email verified</span>
              ) : (
                <>
                  <span className="s-status s-status-pending">Email not verified</span>
                  <button
                    type="button"
                    className="s-btn s-btn-secondary"
                    onClick={onVerifyEmail}
                  >
                    Verify email
                  </button>
                </>
              )}
            </div>
          </section>

          {notice && noticeStyle && (
            <div
              ref={noticeRef}
              className={`${noticeStyle.className} ap-notice`}
              role={notice.tone === "error" ? "alert" : "status"}
            >
              <Icon name={noticeStyle.icon} size={18} />
              <span>{notice.text}</span>
            </div>
          )}

          <div className="ap-grid">
            <section className="ap-tile ap-tile-wide" aria-labelledby="accounts-title">
              <div className="ap-tile-head">
                <span className="ap-icon-well">
                  <Icon name="bank" size={18} />
                </span>
                <div>
                  <h3 id="accounts-title">Your accounts</h3>
                  <p className="s-caption">
                    Linked banks are read-only: Balanz can see them but can't move money out.
                  </p>
                </div>
              </div>

              {summaryError ? (
                <>
                  <div className="s-alert ap-alert-error" role="alert">
                    <Icon name="alert" size={18} />
                    <span>{summaryError}</span>
                  </div>
                  <button
                    type="button"
                    className="s-btn s-btn-secondary"
                    onClick={() => setSummaryRetryKey((key) => key + 1)}
                  >
                    Try again
                  </button>
                </>
              ) : (
                <ul className="ap-account-list" aria-busy={!summary}>
                  {!summary
                    ? [0, 1].map((i) => <li key={i} className="ap-plan-skeleton" aria-hidden />)
                    : summary.accounts.map((acc) => {
                        const synced = timeAgo(acc.lastSyncedAt);
                        return (
                          <li key={acc.id} className="ap-account">
                            <span className="ap-icon-well">
                              <Icon name="bank" size={16} />
                            </span>
                            <span className="ap-account-main">
                              <strong>
                                {acc.bankName || acc.accountName || "Bank account"}
                                {acc.accountNumber ? ` ${acc.accountNumber}` : ""}
                              </strong>
                              <span className="s-caption">
                                {synced ? `Synced ${synced}` : "Not synced yet"}
                              </span>
                            </span>
                            <span className="ap-account-amount">{formatKobo(acc.balance)}</span>
                          </li>
                        );
                      })}
                  {summary && (
                    <li className="ap-account">
                      <span className="ap-icon-well">
                        <Icon name="wallet" size={16} />
                      </span>
                      <span className="ap-account-main">
                        <strong>Balanz wallet</strong>
                        <span className="s-caption">Ready to spend</span>
                      </span>
                      <span className="ap-account-amount">
                        {balance?.balanceFormatted ?? "—"}
                      </span>
                    </li>
                  )}
                </ul>
              )}

              {summary && linkedCount === 0 && (
                <div className="s-alert" role="note">
                  <Icon name="info" size={18} />
                  <span>
                    Link your banks in the Balanz app to see every balance and transaction
                    here, with one total.
                  </span>
                </div>
              )}
            </section>
          </div>

          <span className="s-kicker ap-group-kicker">Your Balanz wallet</span>
          <div className="ap-grid">
            <section className="ap-tile">
              <TileHead
                icon="wallet"
                title="Fund wallet"
                body="Get temporary bank transfer details for the amount you need."
              />
              <form onSubmit={fund}>
                <label className="s-field ap-amount">
                  Amount
                  <input
                    required
                    min="100"
                    type="number"
                    inputMode="decimal"
                    placeholder="5,000"
                    value={amount}
                    onChange={(event) => setAmount(event.target.value)}
                  />
                  <span aria-hidden>₦</span>
                </label>
                <button className="s-btn s-btn-primary" disabled={busy}>
                  Get account details
                  <BtnArrow />
                </button>
              </form>
              {transfer && fundState === "waiting" && (
                <div className="s-alert">
                  <Icon name="bank" size={18} />
                  <div className="ap-transfer">
                    <span>
                      Send <strong>₦{transfer.amount.toLocaleString()}</strong> to
                      {transfer.bankName ? ` ${transfer.bankName}` : " this account"}:
                    </span>
                    <span className="ap-transfer-number">
                      {transfer.accountNumber}
                      <button
                        type="button"
                        className="s-btn s-btn-ghost"
                        onClick={() => void copyAccount()}
                      >
                        <Icon name={copied ? "check" : "copy"} size={16} />
                        {copied ? "Copied" : "Copy"}
                      </button>
                    </span>
                    <span className="ap-fund-live" role="status" aria-live="polite">
                      <span className="ap-live-dot" aria-hidden />
                      Waiting for your transfer. This updates by itself when it arrives.
                    </span>
                    <span className="s-caption">
                      {(() => {
                        const left = formatCountdown(transfer.expiresAt, nowMs);
                        return left
                          ? `These details expire in ${left}.`
                          : "This temporary account expires soon.";
                      })()}
                    </span>
                    <div className="ap-fund-actions">
                      <button
                        type="button"
                        className="s-btn s-btn-secondary"
                        disabled={checking}
                        onClick={() => void verifyFunding(false)}
                      >
                        {checking ? "Checking…" : "I've sent it, check now"}
                      </button>
                    </div>
                    {checkMsg && <span className="s-caption">{checkMsg}</span>}
                  </div>
                </div>
              )}

              {transfer && fundState === "success" && funded && (
                <div className="s-alert ap-alert-success" role="status" aria-live="polite">
                  <Icon name="check" size={18} />
                  <div className="ap-transfer">
                    <strong>{funded.amount} received</strong>
                    <span>
                      {funded.newBalance
                        ? `Your wallet balance is now ${funded.newBalance}.`
                        : "It's in your Balanz wallet."}
                    </span>
                    <div className="ap-fund-actions">
                      <button type="button" className="s-btn s-btn-secondary" onClick={resetFunding}>
                        Fund again
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {transfer && fundState === "failed" && (
                <div className="s-alert ap-alert-error" role="alert">
                  <Icon name="alert" size={18} />
                  <div className="ap-transfer">
                    <strong>That payment failed or was reversed.</strong>
                    <span>
                      If you were debited, contact support at support@balanzafrica.com.ng with
                      reference {transfer.reference}.
                    </span>
                    <div className="ap-fund-actions">
                      <button type="button" className="s-btn s-btn-secondary" onClick={resetFunding}>
                        Try again
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {transfer && fundState === "expired" && (
                <div className="s-alert" role="status">
                  <Icon name="clock" size={18} />
                  <div className="ap-transfer">
                    <strong>These transfer details have expired.</strong>
                    <span>
                      Don't send money to that account any more. If you already sent it,
                      contact support with reference {transfer.reference}.
                    </span>
                    <div className="ap-fund-actions">
                      <button type="button" className="s-btn s-btn-secondary" onClick={resetFunding}>
                        Get new details
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </section>

            <section className="ap-tile">
              <TileHead
                icon="lock"
                title="Account security"
                body={`Need to change your password? We'll send a reset link to ${user.email}.`}
              />
              <button
                type="button"
                className="s-btn s-btn-secondary"
                onClick={onForgotPassword}
              >
                Send password reset link
              </button>
            </section>

            <section className="ap-tile ap-tile-wide">
              <TileHead
                icon="signal"
                title="Buy data"
                body="Pick a network, enter the number, then choose a plan. Paid from your wallet."
              />
              <div className="s-tabs" role="group" aria-label="Network">
                {NETWORKS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={network === item.id}
                    className={network === item.id ? "on" : undefined}
                    onClick={() => {
                      setNetwork(item.id);
                      closeConfirm();
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <label className="s-field">
                Recipient phone number
                <input
                  required
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="0803 000 0000"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                />
              </label>

              {planError ? (
                <div className="s-alert ap-alert-error" role="alert">
                  <Icon name="alert" size={18} />
                  <span>{planError}</span>
                </div>
              ) : null}
              {planError ? (
                <button
                  type="button"
                  className="s-btn s-btn-secondary"
                  onClick={() => setPlansRetryKey((key) => key + 1)}
                >
                  Retry loading plans
                </button>
              ) : null}
              {plansAreStale && (
                <p className="s-caption">
                  Showing recently cached plans. Prices will be confirmed at checkout.
                </p>
              )}
              {!recipient && plans.length > 0 && (
                <p className="s-caption">Enter a phone number to choose a plan.</p>
              )}

              {!plansLoading && !planError && plans.length === 0 && (
                <p className="s-caption">No plans for this network right now. Try another network or check back soon.</p>
              )}

              <ul className="ap-plan-list" aria-busy={plansLoading}>
                {plansLoading
                  ? Array.from({ length: 4 }).map((_, i) => (
                      <li key={i} className="ap-plan-skeleton" aria-hidden />
                    ))
                  : plans.map((plan) => (
                      <li key={plan.variationCode}>
                        <button
                          type="button"
                          className={
                            confirmPlan?.variationCode === plan.variationCode
                              ? "ap-plan is-selected"
                              : "ap-plan"
                          }
                          disabled={!recipient || busy}
                          aria-pressed={confirmPlan?.variationCode === plan.variationCode}
                          onClick={() => openConfirm(plan)}
                        >
                          <span className="ap-plan-main">
                            <strong>{plan.name}</strong>
                            <span className="s-caption">
                              {plan.validity ?? network.toUpperCase()}
                            </span>
                          </span>
                          <span className="ap-plan-price">
                            ₦{plan.amountNaira.toLocaleString()}
                          </span>
                          <span className="s-btn-arrow" aria-hidden>
                            <Icon name="chevronRight" size={16} strokeWidth={2} />
                          </span>
                        </button>
                      </li>
                    ))}
              </ul>

              {confirmPlan && (
                <form className="ap-confirm" onSubmit={buy} aria-label="Confirm data purchase">
                  <div className="ap-confirm-summary">
                    <span className="s-caption">You're buying</span>
                    <strong>
                      {confirmPlan.name} · ₦{confirmPlan.amountNaira.toLocaleString()}
                    </strong>
                    <span className="s-caption">
                      For {recipient} on {NETWORKS.find((n) => n.id === network)?.label ?? network}, paid
                      from your Balanz wallet.
                    </span>
                  </div>
                  <label className={pinError ? "s-field is-error" : "s-field"}>
                    Transaction PIN
                    <input
                      autoFocus
                      required
                      type="password"
                      inputMode="numeric"
                      autoComplete="off"
                      pattern="[0-9]{4}"
                      maxLength={4}
                      placeholder="4-digit PIN"
                      value={pin}
                      onChange={(event) => setPin(event.target.value.replace(/\D/g, "").slice(0, 4))}
                    />
                    {pinError && <small>{pinError}</small>}
                  </label>
                  <div className="ap-confirm-actions">
                    <button className="s-btn s-btn-primary" disabled={busy || pin.length !== 4}>
                      {busy ? "Buying…" : `Pay ₦${confirmPlan.amountNaira.toLocaleString()}`}
                      <BtnArrow />
                    </button>
                    <button type="button" className="s-btn s-btn-ghost" disabled={busy} onClick={closeConfirm}>
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </section>

            <section className="ap-tile ap-tile-wide">
              <TileHead
                icon="device"
                title="More in the app"
                body="Link banks, buy airtime, send money, save toward goals and withdraw to your bank in the Balanz app. Insights is coming soon."
              />
              <a className="s-btn s-btn-primary" href="/download">
                Get the app
                <BtnArrow />
              </a>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
