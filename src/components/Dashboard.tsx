import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import "../site.css";
import { request } from "../lib/api";
import type { Balance, DataPlan, Notice, User } from "../types/balanz";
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

interface TransferDetails {
  amount: number;
  accountNumber: string;
  bankName?: string;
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
  const [network, setNetwork] = useState("mtn");
  const [phone, setPhone] = useState("");
  const [plans, setPlans] = useState<DataPlan[]>([]);
  const [plansAreStale, setPlansAreStale] = useState(false);
  const [planError, setPlanError] = useState("");
  const [plansRetryKey, setPlansRetryKey] = useState(0);

  // Purchases happen far below the notice; bring it into view when it changes.
  const noticeRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (notice) noticeRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [notice]);

  const refreshBalance = async () =>
    onBalanceChange(await request<Balance>("/wallet/balance", {}, token));

  useEffect(() => {
    setPlanError("");
    setPlans([]);
    setPlansAreStale(false);
    request<{ plans: DataPlan[]; stale: boolean }>(
      `/data/plans/${network}`,
      {},
      token,
    )
      .then((catalog) => {
        setPlans(catalog.plans);
        setPlansAreStale(catalog.stale);
      })
      .catch((error) =>
        setPlanError(
          error instanceof Error ? error.message : "Could not load plans",
        ),
      );
  }, [network, token, plansRetryKey]);

  const fund = async (event: FormEvent) => {
    event.preventDefault();
    onBusyChange(true);
    onNotice(null);
    setTransfer(null);
    setCopied(false);
    try {
      const data = await request<{
        virtualAccount: { accountNumber: string; bankName?: string };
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
        amount: Number(amount),
        accountNumber: data.virtualAccount.accountNumber,
        bankName: data.virtualAccount.bankName,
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

  const copyAccount = async () => {
    if (!transfer) return;
    try {
      await navigator.clipboard.writeText(transfer.accountNumber);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const buy = async (plan: DataPlan) => {
    onBusyChange(true);
    onNotice(null);
    try {
      const data = await request<{ status: string; amountFormatted: string }>(
        "/data/orders",
        {
          method: "POST",
          body: JSON.stringify({
            network,
            variationCode: plan.variationCode,
            phone,
            idempotencyKey: crypto.randomUUID(),
          }),
        },
        token,
      );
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
      onNotice({
        tone: "error",
        text: error instanceof Error ? error.message : "Data purchase failed",
      });
    } finally {
      onBusyChange(false);
    }
  };

  const noticeStyle = notice ? NOTICE_STYLE[notice.tone] : null;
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
            <span className="s-kicker">Your wallet</span>
            <h1>{firstName ? `Hi, ${firstName}.` : "Welcome back."}</h1>
          </div>

          <section className="ap-balance" aria-label="Wallet balance">
            <div>
              <small>Wallet balance</small>
              <strong>{balance?.balanceFormatted ?? "—"}</strong>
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
              {transfer && (
                <div className="s-alert" role="status">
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
                    <span className="s-caption">This temporary account expires soon.</span>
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
                    onClick={() => setNetwork(item.id)}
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
              {!phone && plans.length > 0 && (
                <p className="s-caption">Enter a phone number to choose a plan.</p>
              )}

              <ul className="ap-plan-list" aria-busy={!planError && plans.length === 0}>
                {!planError && plans.length === 0
                  ? Array.from({ length: 4 }).map((_, i) => (
                      <li key={i} className="ap-plan-skeleton" aria-hidden />
                    ))
                  : plans.map((plan) => (
                      <li key={plan.variationCode}>
                        <button
                          type="button"
                          className="ap-plan"
                          disabled={!phone || busy}
                          onClick={() => void buy(plan)}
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
            </section>

            <section className="ap-tile ap-tile-wide">
              <TileHead
                icon="device"
                title="More in the app"
                body="Airtime, transfers, savings goals and withdrawals to your bank are in the Balanz app."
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
