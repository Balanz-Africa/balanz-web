import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { formatKobo } from "../../lib/format";
import { BtnArrow, Icon } from "../site/Icon";
import { AccountNumberDetails } from "./AccountNumber";
import { useAccountNumber } from "./useAccountNumber";
import { useBalancePrivacy } from "./balancePrivacy";
import { useDash } from "./DashboardContext";
import { TileHead } from "./ui";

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
  return `${Math.floor(totalSec / 60)}:${String(totalSec % 60).padStart(2, "0")}`;
}

/** Add money: the person's own account number, or a one-time one until they have it. */
export function FundWallet() {
  const { api, topUp } = useDash();
  const { account, loading } = useAccountNumber(api);
  const [oneTime, setOneTime] = useState(false);

  // Nothing to say until we know; if we can't find out, the one-time way works.
  if (loading) return <section className="ap-tile ap-tile-wide" aria-label="Add money" aria-busy />;
  if (account?.status !== "ready" || oneTime) return <OneTimeFunding />;

  return (
    <section className="ap-tile ap-tile-wide" aria-label="Add money">
      <TileHead
        icon="plus"
        title="Add money"
        body="This is your own account number. Send any amount from any bank, any time, and it goes into your wallet by itself."
      />
      <div className="s-alert">
        <Icon name="bank" size={18} />
        <div className="ap-transfer">
          {topUp && (
            <strong>Send ₦{topUp.naira.toLocaleString()} or more here</strong>
          )}
          <AccountNumberDetails account={account} />
          <span className="s-caption">
            From ₦10,000, the sender's bank may add the government's ₦50 stamp duty.
          </span>
        </div>
      </div>
      <p className="s-caption">
        Having trouble?{" "}
        <button type="button" className="ap-link" onClick={() => setOneTime(true)}>
          Use a one-time number
        </button>
      </p>
    </section>
  );
}

/** A temporary account for one exact amount, with live "received" feedback. */
function OneTimeFunding() {
  const { api, notify, refreshBalance, busy, setBusy, topUp, goTo } = useDash();
  // Sent here to cover a shortfall: start with the missing amount filled in.
  const [amount, setAmount] = useState(topUp ? String(topUp.naira) : "");
  const [transfer, setTransfer] = useState<TransferDetails | null>(null);
  const [copied, setCopied] = useState(false);
  const [fundState, setFundState] = useState<FundState>("waiting");
  const { hidden } = useBalancePrivacy();
  const [funded, setFunded] = useState<{ amount: string; newBalance?: string } | null>(null);
  const [checking, setChecking] = useState(false);
  const [checkMsg, setCheckMsg] = useState("");
  const [nowMs, setNowMs] = useState(() => Date.now());

  const fund = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    notify(null);
    setTransfer(null);
    setCopied(false);
    setFundState("waiting");
    setFunded(null);
    setCheckMsg("");
    try {
      const data = await api<{
        reference: string;
        virtualAccount: { accountNumber: string; bankName?: string; expiresAt?: string };
      }>("/funding/initialize", {
        method: "POST",
        body: JSON.stringify({ amountKobo: Math.round(Number(amount) * 100) }),
      });
      setTransfer({
        reference: data.reference,
        amount: Number(amount),
        accountNumber: data.virtualAccount.accountNumber,
        bankName: data.virtualAccount.bankName,
        expiresAt: data.virtualAccount.expiresAt,
      });
    } catch (error) {
      notify({
        tone: "error",
        text: error instanceof Error ? error.message : "Funding could not be initialized",
      });
    } finally {
      setBusy(false);
    }
  };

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
      const result = await api<{
        status: "success" | "pending" | "failed";
        amountFormatted?: string;
        newBalanceFormatted?: string;
      }>(`/funding/verify/${transfer.reference}`, { method: "POST", body: "{}" });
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
  // The poller always calls the latest verifyFunding.
  const verifyRef = useRef(verifyFunding);
  verifyRef.current = verifyFunding;

  // Poll while waiting: fast at first, then slower until the account expires.
  // Paused while the tab is hidden; checks at once when it comes back.
  useEffect(() => {
    if (!transfer || fundState !== "waiting") return;
    const startedAt = Date.now();
    const expiresAtMs = transfer.expiresAt ? Date.parse(transfer.expiresAt) : NaN;
    let timer: number | undefined;

    const tick = () => {
      if (!Number.isNaN(expiresAtMs) && Date.now() > expiresAtMs) {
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

  useEffect(() => {
    if (!transfer?.expiresAt || fundState !== "waiting") return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [transfer, fundState]);

  const reset = () => {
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

  return (
    <section className="ap-tile ap-tile-wide" aria-label="Add money">
      <TileHead
        icon="plus"
        title="Add money"
        body="Get temporary bank transfer details for the amount you need. We'll tell you the moment it arrives."
      />
      <form onSubmit={fund} className="ap-inline-form">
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
              <button type="button" className="s-btn s-btn-ghost" onClick={() => void copyAccount()}>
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
                return left ? `These details expire in ${left}.` : "This temporary account expires soon.";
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
              {funded.newBalance && !hidden
                ? `Your wallet balance is now ${funded.newBalance}.`
                : "It's in your Balanz wallet."}
            </span>
            <div className="ap-goal-actions ap-fund-actions">
              {topUp && (
                <button
                  type="button"
                  className="s-btn s-btn-primary"
                  onClick={() => goTo(topUp.backTo.section, topUp.backTo.sub)}
                >
                  {topUp.backTo.label}
                  <BtnArrow />
                </button>
              )}
              <button type="button" className="s-btn s-btn-secondary" onClick={reset}>
                Add more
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
              If you were debited, <a href="/contact">write to us</a> with reference{" "}
              {transfer.reference}.
            </span>
            <div className="ap-fund-actions">
              <button type="button" className="s-btn s-btn-secondary" onClick={reset}>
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
              Don't send money to that account any more. If you already sent it,{" "}
              <a href="/contact">write to us</a> with reference {transfer.reference}.
            </span>
            <div className="ap-fund-actions">
              <button type="button" className="s-btn s-btn-secondary" onClick={reset}>
                Get new details
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
