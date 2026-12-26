import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { ApiError } from "../../lib/api";
import { checkAmount, formatDate, formatKobo, formatNaira, nairaToKobo, stampDutyOn } from "../../lib/format";
import type { BalanzRecipient, Bank, BankRecipient, Payout, PayoutFeeQuote, ResolvedAccount, TransferReceipt, WalletTx } from "../../types/balanz";
import { BtnArrow, Icon } from "../site/Icon";
import { BalanceNote } from "./BalanceNote";
import { BankLogo } from "./BankLogo";
import { useBalancePrivacy } from "./balancePrivacy";
import { useDash } from "./DashboardContext";
import { FundWallet } from "./FundWallet";
import { WalletTxList } from "./HomePage";
import { PinConfirm, type ConfirmResult } from "./PinConfirm";
import { useLoader } from "./useLoader";
import { ErrorAlert, Skeletons, SubTabs, TileHead } from "./ui";

/** One-tap choices: people paid before, or likely banks. */
function Choices({
  label,
  items,
}: {
  label: string;
  items: { key: string; text: string; detail?: string; logo?: ReactNode; onPick: () => void }[];
}) {
  if (items.length === 0) return null;
  return (
    <div className="ap-choices" role="group" aria-label={label}>
      <span className="s-caption">{label}</span>
      <div className="ap-chips">
        {items.map((item) => (
          <button key={item.key} type="button" onClick={item.onPick}>
            {item.logo}
            <span>{item.text}</span>
            {item.detail && <small>{item.detail}</small>}
          </button>
        ))}
      </div>
    </div>
  );
}

// ── Send to a Balanz user ───────────────────────────────────────────────────
function SendMoney() {
  const { api, balance, refreshBalance, busy } = useDash();
  const { hidden } = useBalancePrivacy();
  const [email, setEmail] = useState("");
  const [recipient, setRecipient] = useState<{ email: string; displayName: string | null } | null>(null);
  const [lookupError, setLookupError] = useState("");
  const [looking, setLooking] = useState(false);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [confirming, setConfirming] = useState(false);
  const amountKobo = nairaToKobo(amount);
  const { isOver } = checkAmount(amountKobo, balance?.balanceMinor);

  const people = useLoader(() => api<BalanzRecipient[]>("/wallet/recipients"), [api]);

  const lookup = async (address: string) => {
    setLooking(true);
    setLookupError("");
    setRecipient(null);
    setConfirming(false);
    try {
      const found = await api<{ email: string; displayName: string | null }>(
        `/wallet/lookup?email=${encodeURIComponent(address.trim().toLowerCase())}`,
      );
      setRecipient(found);
    } catch (error) {
      setLookupError(
        error instanceof ApiError && error.status === 404
          ? "No Balanz account uses that email. Check it and try again."
          : error instanceof Error
            ? error.message
            : "Couldn't look that up",
      );
    } finally {
      setLooking(false);
    }
  };

  const reset = () => {
    setRecipient(null);
    setEmail("");
    setAmount("");
    setNote("");
    setConfirming(false);
  };

  return (
    <section className="ap-tile ap-tile-wide" aria-label="Send money">
      <TileHead
        icon="send"
        title="Send to a Balanz user"
        body="Instant and free between Balanz wallets. Find them by the email on their account."
      />
      {!recipient && (
        <Choices
          label="Paid before"
          items={(people.data ?? []).map((p) => ({
            key: p.email,
            text: p.displayName || p.email,
            onPick: () => {
              setEmail(p.email);
              void lookup(p.email);
            },
          }))}
        />
      )}
      <form
        className="ap-inline-form"
        onSubmit={(event: FormEvent) => {
          event.preventDefault();
          void lookup(email);
        }}
      >
        <label className="s-field">
          Their email
          <input
            required
            type="email"
            autoComplete="off"
            placeholder="friend@example.com"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setRecipient(null);
            }}
          />
        </label>
        <button className="s-btn s-btn-secondary" disabled={looking || !email}>
          {looking ? "Finding…" : "Find"}
        </button>
      </form>
      {lookupError && <ErrorAlert message={lookupError} />}

      {recipient && (
        <>
          <div className="ap-account">
            <span className="ap-icon-well">
              <Icon name="user" size={16} />
            </span>
            <span className="ap-account-main">
              <strong>{recipient.displayName || recipient.email}</strong>
              <span className="s-caption">{recipient.email}</span>
            </span>
          </div>
          <div className="ap-form-grid">
            <label className={`s-field ap-amount${isOver ? " is-error" : ""}`}>
              Amount
              <input
                required
                type="number"
                inputMode="decimal"
                min="1"
                placeholder="2,000"
                value={amount}
                onChange={(event) => {
                  setAmount(event.target.value);
                  setConfirming(false);
                }}
              />
              <span aria-hidden>₦</span>
            </label>
            <label className="s-field">
              Note (optional)
              <input
                maxLength={100}
                placeholder="What's it for?"
                value={note}
                onChange={(event) => setNote(event.target.value)}
              />
            </label>
          </div>
          <BalanceNote
            amountKobo={amountKobo}
            availableKobo={balance?.balanceMinor}
            place="in your wallet"
            verb="Send"
            onUseMax={(naira) => {
              setAmount(naira);
              setConfirming(false);
            }}
            backTo={{ section: "wallet", sub: "send", label: "Back to sending" }}
          />
          <button
            type="button"
            className="s-btn s-btn-primary"
            disabled={!amountKobo || isOver || busy}
            onClick={() => setConfirming(true)}
          >
            Continue
            <BtnArrow />
          </button>
          {confirming && amountKobo && (
            <PinConfirm
              eyebrow="You're sending"
              summary={`${formatKobo(amountKobo)} to ${recipient.displayName || recipient.email}`}
              detail="From your Balanz wallet. This can't be undone."
              payLabel={`Send ${formatKobo(amountKobo)}`}
              onClose={(result) => (result ? reset() : setConfirming(false))}
              onConfirm={async (pin, idempotencyKey): Promise<ConfirmResult> => {
                const receipt = await api<TransferReceipt>("/wallet/transfer", {
                  method: "POST",
                  body: JSON.stringify({
                    receiverEmail: recipient.email,
                    amountKobo,
                    pin,
                    description: note.trim() || undefined,
                    idempotencyKey,
                  }),
                });
                refreshBalance().catch(() => undefined);
                return {
                  tone: "success",
                  title: "Money sent",
                  message: `${receipt.amountFormatted} is in ${receipt.recipientName ?? recipient.displayName ?? recipient.email}'s Balanz wallet.`,
                  details: [
                    { label: "To", value: recipient.displayName ? `${recipient.displayName} (${recipient.email})` : recipient.email },
                    { label: "Amount", value: receipt.amountFormatted },
                    ...(hidden ? [] : [{ label: "New balance", value: receipt.newBalanceFormatted }]),
                    { label: "Reference", value: receipt.reference },
                  ],
                };
              }}
            />
          )}
        </>
      )}
    </section>
  );
}

// ── Withdraw to a bank account ──────────────────────────────────────────────
const PAYOUT_STATUS: Record<Payout["status"], { cls: string; label: string }> = {
  processing: { cls: "s-status-pending", label: "Processing" },
  success: { cls: "s-status-success", label: "Paid" },
  failed: { cls: "s-status-failed", label: "Failed · refunded" },
};

function payoutStatus(p: Payout) {
  if (p.status === "processing" && p.sent) return { cls: "s-status-success", label: "Sent" };
  return PAYOUT_STATUS[p.status] ?? PAYOUT_STATUS.processing;
}

function Withdraw() {
  const { api, balance, refreshBalance, busy } = useDash();
  const banks = useLoader(() => api<Bank[]>("/payouts/banks"), [api]);
  const [tick, setTick] = useState(0);
  const payouts = useLoader(() => api<Payout[]>("/payouts"), [api, tick]);
  const feeQuote = useLoader(() => api<PayoutFeeQuote>("/payouts/fee"), [api, tick]);
  const fee = feeQuote.data;
  const feeKobo = fee?.feeMinor ?? 0;
  const [bankCode, setBankCode] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [resolved, setResolved] = useState<ResolvedAccount | null>(null);
  const [resolveError, setResolveError] = useState("");
  const [resolving, setResolving] = useState(false);
  const [amount, setAmount] = useState("");
  const [confirming, setConfirming] = useState(false);
  const amountKobo = nairaToKobo(amount);
  const duty =
    fee?.stampDutyMinor && fee.stampDutyFromMinor
      ? { kobo: fee.stampDutyMinor, fromKobo: fee.stampDutyFromMinor }
      : undefined;
  const dutyKobo = stampDutyOn(amountKobo, duty);
  const { isOver } = checkAmount(amountKobo, balance?.balanceMinor, feeKobo, duty);

  const people = useLoader(() => api<BankRecipient[]>("/payouts/recipients"), [api, tick]);
  const complete = /^\d{10}$/.test(accountNumber);
  const suggested = useLoader(
    () =>
      complete
        ? api<Bank[]>("/payouts/suggest-banks", { method: "POST", body: JSON.stringify({ accountNumber }) })
        : Promise.resolve([]),
    [api, accountNumber, complete],
  );

  // Resolve the account name as soon as a bank and 10 digits are in.
  useEffect(() => {
    setResolved(null);
    setResolveError("");
    setResolving(false);
    setConfirming(false);
    if (!bankCode || !/^\d{10}$/.test(accountNumber)) return;
    let outdated = false;
    setResolving(true);
    api<ResolvedAccount>("/payouts/resolve", {
      method: "POST",
      body: JSON.stringify({ bankCode, accountNumber }),
    })
      .then((r) => !outdated && setResolved(r))
      .catch((e) => !outdated && setResolveError(e instanceof Error ? e.message : "Couldn't verify that account"))
      .finally(() => !outdated && setResolving(false));
    return () => {
      outdated = true;
    };
  }, [api, bankCode, accountNumber]);

  return (
    <div className="ap-grid">
      <section className="ap-tile ap-tile-wide" aria-label="Withdraw to bank">
        <TileHead
          icon="bank"
          title="Withdraw to your bank"
          body="Send money from your Balanz wallet to any Nigerian bank account."
        />
        {banks.error && <ErrorAlert message={banks.error} onRetry={banks.reload} />}
        {!accountNumber && (
          <Choices
            label="Paid before"
            items={(people.data ?? []).map((p) => ({
              key: p.bankCode + p.accountNumber,
              text: p.accountName,
              detail: `${p.bankName ?? "Bank"} ··${p.accountNumber.slice(-4)}`,
              logo: <BankLogo small bankName={p.bankName} bankCode={p.bankCode} />,
              onPick: () => {
                setAccountNumber(p.accountNumber);
                setBankCode(p.bankCode);
              },
            }))}
          />
        )}
        <div className="ap-form-grid">
          <label className="s-field">
            Account number
            <input
              inputMode="numeric"
              maxLength={10}
              placeholder="10 digits"
              value={accountNumber}
              onChange={(event) => {
                // A bank picked for another number is never reused.
                setAccountNumber(event.target.value.replace(/\D/g, "").slice(0, 10));
                setBankCode("");
              }}
            />
          </label>
          <label className="s-field">
            Bank
            <select
              className="ap-select"
              value={bankCode}
              disabled={!complete || banks.loading || !!banks.error}
              onChange={(event) => setBankCode(event.target.value)}
            >
              <option value="">
                {!complete ? "Type the number first" : banks.loading ? "Loading banks…" : "Choose the bank"}
              </option>
              {(banks.data ?? []).map((b) => (
                <option key={b.code} value={b.code}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        {complete && !bankCode && !suggested.loading && (
          <Choices
            label="Likely banks for this number"
            items={(suggested.data ?? []).map((b) => ({
              key: b.code,
              text: b.name,
              logo: <BankLogo small bankName={b.name} bankCode={b.code} />,
              onPick: () => setBankCode(b.code),
            }))}
          />
        )}
        {resolving && <p className="s-caption">Checking the account name…</p>}
        {resolveError && <ErrorAlert message={resolveError} />}
        {resolved && (
          <>
            <div className="ap-account">
              <BankLogo bankName={resolved.bankName} bankCode={bankCode} />
              <span className="ap-account-main">
                <strong>{resolved.accountName}</strong>
                <span className="s-caption">
                  {resolved.bankName ?? "Bank"} · {resolved.accountNumber}
                </span>
              </span>
            </div>
            <label className={`s-field ap-amount${isOver ? " is-error" : ""}`}>
              Amount
              <input
                type="number"
                inputMode="decimal"
                min="1"
                placeholder="10,000"
                value={amount}
                onChange={(event) => {
                  setAmount(event.target.value);
                  setConfirming(false);
                }}
              />
              <span aria-hidden>₦</span>
            </label>
            <BalanceNote
              amountKobo={amountKobo}
              availableKobo={balance?.balanceMinor}
              feeKobo={feeKobo}
              duty={duty}
              minKobo={100_00}
              place="in your wallet"
              verb="Withdraw"
              onUseMax={(naira) => {
                setAmount(naira);
                setConfirming(false);
              }}
              backTo={{ section: "wallet", sub: "withdraw", label: "Back to withdrawal" }}
            />
            {fee && (
              <p className="s-caption">
                {fee.feeMinor > 0
                  ? `A ${fee.feeFormatted} fee applies: you've used today's ${fee.freePerDay} free withdrawals.`
                  : `${dutyKobo > 0 ? "No Balanz fee" : "Free"}. ${fee.freeLeftToday} of ${fee.freePerDay} free withdrawals left today, then ${fee.standardFeeFormatted} each.`}
              </p>
            )}
            {duty && dutyKobo > 0 && (
              <p className="s-caption">
                {formatNaira(dutyKobo)} stamp duty applies. The government charges it from{" "}
                {formatNaira(duty.fromKobo)}.
              </p>
            )}
            <button
              type="button"
              className="s-btn s-btn-primary"
              disabled={!amountKobo || isOver || busy}
              onClick={() => setConfirming(true)}
            >
              Continue
              <BtnArrow />
            </button>
            {confirming && amountKobo && (
              <PinConfirm
                eyebrow="You're withdrawing"
                summary={`${formatKobo(amountKobo)} to ${resolved.accountName}`}
                detail={`${resolved.bankName ?? "Bank"} · ${resolved.accountNumber} · ${
                  feeKobo + dutyKobo > 0
                    ? [
                        feeKobo > 0 && `${formatKobo(feeKobo)} fee`,
                        dutyKobo > 0 && `${formatKobo(dutyKobo)} stamp duty (government)`,
                        `${formatKobo(amountKobo + feeKobo + dutyKobo)} in total`,
                      ]
                        .filter(Boolean)
                        .join(", ")
                    : "No fee"
                }`}
                payLabel={`Withdraw ${formatKobo(amountKobo)}`}
                onClose={(result) => {
                  setConfirming(false);
                  if (result) setAmount("");
                }}
                onConfirm={async (pin, idempotencyKey): Promise<ConfirmResult> => {
                  const payout = await api<Payout>("/payouts/transfer", {
                    method: "POST",
                    body: JSON.stringify({ bankCode, accountNumber, amountKobo, pin, idempotencyKey }),
                  });
                  setTick((t) => t + 1);
                  refreshBalance().catch(() => undefined);
                  const rows = [
                    { label: "To", value: `${resolved.accountName}, ${resolved.bankName ?? "Bank"} ${resolved.accountNumber}` },
                    { label: "Amount", value: payout.amountFormatted },
                    ...(payout.feeMinor ? [{ label: "Fee", value: payout.feeFormatted ?? formatKobo(payout.feeMinor) }] : []),
                    ...(payout.stampDutyMinor
                      ? [{ label: "Stamp duty (government)", value: formatKobo(payout.stampDutyMinor) }]
                      : []),
                    { label: "Reference", value: payout.reference },
                  ];
                  if (payout.status === "success") {
                    return { tone: "success", title: "Withdrawal paid", details: rows };
                  }
                  if (payout.status === "failed") {
                    return {
                      tone: "failed",
                      title: "Withdrawal failed",
                      message: `The bank didn't accept it. ${formatKobo(payout.amountMinor + (payout.feeMinor ?? 0) + (payout.stampDutyMinor ?? 0))} is back in your Balanz wallet${payout.feeMinor || payout.stampDutyMinor ? ", charges included" : ""}.`,
                      details: rows,
                    };
                  }
                  if (payout.sent) {
                    return {
                      tone: "success",
                      title: "Withdrawal sent",
                      message:
                        "Banks usually add it within minutes. If the bank can't accept it, the money comes back to your wallet.",
                      details: rows,
                    };
                  }
                  return {
                    tone: "processing",
                    title: "Confirming your withdrawal",
                    message:
                      "We're checking that it went through, so please don't send it again. If it fails, the money comes back to your wallet.",
                    details: rows,
                  };
                }}
              />
            )}
          </>
        )}
      </section>

      <section className="ap-tile ap-tile-wide" aria-label="Your withdrawals">
        <TileHead icon="clock" title="Your withdrawals" />
        {payouts.error ? (
          <ErrorAlert message={payouts.error} onRetry={payouts.reload} />
        ) : payouts.loading ? (
          <Skeletons count={2} />
        ) : payouts.data && payouts.data.length > 0 ? (
          <ul className="ap-activity">
            {payouts.data.slice(0, 10).map((p) => {
              const st = payoutStatus(p);
              return (
                <li key={p.id}>
                  <BankLogo bankName={p.bankName} bankCode={p.bankCode} />
                  <span className="ap-activity-main">
                    <strong>{p.accountName ?? p.accountNumber}</strong>
                    <span className="s-caption">
                      {p.bankName ?? "Bank"} · {formatDate(p.createdAt)}
                    </span>
                  </span>
                  <span className="ap-activity-side">
                    −{p.amountFormatted}
                    <span className={`s-status ${st.cls}`}>{st.label}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="s-caption">No withdrawals yet.</p>
        )}
      </section>
    </div>
  );
}

// ── History (paged) ─────────────────────────────────────────────────────────
const PAGE = 20;

function WalletHistory() {
  const { api } = useDash();
  const [items, setItems] = useState<WalletTx[]>([]);
  const [offset, setOffset] = useState(0);
  const [done, setDone] = useState(false);
  const page = useLoader(
    async () => ({
      at: offset,
      rows: await api<WalletTx[]>(`/wallet/transactions?limit=${PAGE}&offset=${offset}`),
    }),
    [api, offset],
  );

  // Append each page once; the page carries its own offset so a re-render can't
  // add the previous page twice.
  useEffect(() => {
    if (!page.data) return;
    const { at, rows } = page.data;
    setItems((prev) => {
      if (at === 0) return rows;
      const seen = new Set(prev.map((tx) => tx.id));
      return [...prev, ...rows.filter((tx) => !seen.has(tx.id))];
    });
    if (rows.length < PAGE) setDone(true);
  }, [page.data]);

  return (
    <section className="ap-tile ap-tile-wide" aria-label="Wallet history">
      <TileHead icon="clock" title="Wallet history" body="Every movement in and out of your Balanz wallet." />
      {items.length > 0 && <WalletTxList items={items} />}
      {page.error ? (
        <ErrorAlert message={page.error} onRetry={page.reload} />
      ) : page.loading ? (
        <Skeletons count={items.length ? 1 : 4} />
      ) : items.length === 0 ? (
        <p className="s-caption">No wallet activity yet. Add money to get started.</p>
      ) : (
        !done && (
          <button type="button" className="s-btn s-btn-secondary" onClick={() => setOffset((o) => o + PAGE)}>
            Load more
          </button>
        )
      )}
    </section>
  );
}

export function WalletPage({ sub }: { sub?: string }) {
  const active = sub === "send" || sub === "withdraw" || sub === "history" ? sub : "add";
  return (
    <>
      <SubTabs
        section="wallet"
        active={active}
        label="Wallet"
        tabs={[
          { id: "add", label: "Add money" },
          { id: "send", label: "Send" },
          { id: "withdraw", label: "Withdraw" },
          { id: "history", label: "History" },
        ]}
      />
      {active === "add" && (
        <div className="ap-grid">
          <FundWallet />
        </div>
      )}
      {active === "send" && (
        <div className="ap-grid">
          <SendMoney />
        </div>
      )}
      {active === "withdraw" && <Withdraw />}
      {active === "history" && (
        <div className="ap-grid">
          <WalletHistory />
        </div>
      )}
    </>
  );
}
