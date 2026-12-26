import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { ApiError } from "../lib/api";
import { checkPayout, listStuckPayouts, refundPayout } from "./adminApi";
import { formatAge, formatDate, formatNairaMinor } from "./format";
import ReasonDialog from "./ReasonDialog";
import type { AdminPayoutAnswer, AdminStuckPayout } from "./types";

const THRESHOLDS: { value: number; label: string }[] = [
  { value: 15, label: "15 minutes" },
  { value: 60, label: "1 hour" },
  { value: 240, label: "4 hours" },
  { value: 1440, label: "24 hours" },
];

interface StuckPayoutsProps {
  token: string;
  onAuthError: () => void;
}

/** Bank payouts still "processing" past a threshold: ask Flutterwave, and refund one they never got. */
export default function StuckPayouts({ token, onAuthError }: StuckPayoutsProps) {
  const [minutes, setMinutes] = useState(15);
  const [payouts, setPayouts] = useState<AdminStuckPayout[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // What Flutterwave said, per payout, until the next refresh.
  const [answers, setAnswers] = useState<Record<string, AdminPayoutAnswer>>({});
  const [checking, setChecking] = useState<string | null>(null);
  const [refunding, setRefunding] = useState<AdminStuckPayout | null>(null);
  const closeDialog = useCallback(() => setRefunding(null), []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    setAnswers({});
    try {
      const data = await listStuckPayouts(token, minutes);
      // Oldest first: the longest-waiting customer needs attention first.
      setPayouts([...data].sort((a, b) => b.ageMinutes - a.ageMinutes));
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return onAuthError();
      setError(err instanceof ApiError ? err.message : "Could not load payouts.");
    } finally {
      setLoading(false);
    }
  }, [token, minutes, onAuthError]);

  useEffect(() => {
    load();
  }, [load]);

  const check = async (id: string) => {
    setChecking(id);
    setError(null);
    try {
      const answer = await checkPayout(token, id);
      setAnswers((all) => ({ ...all, [id]: answer }));
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return onAuthError();
      setError(err instanceof ApiError ? err.message : "Could not check. Try again.");
    } finally {
      setChecking(null);
    }
  };

  return (
    <>
      <div className="admin-main-head">
        <div>
          <span className="eyebrow">Flutterwave</span>
          <h1>Stuck payouts</h1>
        </div>
        <div className="admin-head-controls">
          <label className="admin-field">
            <span>Processing longer than</span>
            <select
              className="admin-select"
              value={minutes}
              onChange={(e) => setMinutes(Number(e.target.value))}
            >
              {THRESHOLDS.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>
          <button
            className="button secondary"
            type="button"
            onClick={load}
            disabled={loading}
          >
            <RefreshCw
              size={16}
              className={loading ? "admin-spin" : undefined}
              aria-hidden="true"
            />
            Refresh
          </button>
        </div>
      </div>

      <div className="admin-section-gap" />
      {error ? <output className="admin-error">{error}</output> : null}

      <div className="admin-table-wrap">
        <table className="admin-table admin-table--dense admin-table--cards">
          <thead>
            <tr>
              <th>Payout</th>
              <th>Customer</th>
              <th>Destination</th>
              <th className="admin-num">Amount</th>
              <th>Age</th>
              <th>Flutterwave</th>
            </tr>
          </thead>
          <tbody>
            {payouts.map((p) => (
              <tr key={p.id} className="admin-row--pending">
                <td>
                  <div className="admin-mono admin-strong admin-nowrap">{p.reference}</div>
                  <div className="admin-sub">{formatDate(p.createdAt)}</div>
                </td>
                <td data-label="Customer">
                  <div>{p.customer?.email ?? "—"}</div>
                  {p.customer?.name ? (
                    <div className="admin-sub">{p.customer.name}</div>
                  ) : null}
                </td>
                <td data-label="Destination">
                  <div>{p.accountName ?? "—"}</div>
                  <div className="admin-sub">
                    {p.bankName ?? p.bankCode} ·{" "}
                    <span className="admin-mono">{p.accountNumber}</span>
                  </div>
                </td>
                <td className="admin-num admin-strong" data-label="Amount">{p.amountFormatted}</td>
                <td data-label="Age">{formatAge(p.ageMinutes)}</td>
                <td data-label="Flutterwave">
                  <PayoutActions
                    payout={p}
                    answer={answers[p.id]}
                    checking={checking === p.id}
                    disabled={checking !== null}
                    onCheck={() => check(p.id)}
                    onRefund={() => setRefunding(p)}
                  />
                </td>
              </tr>
            ))}
            {!loading && payouts.length === 0 ? (
              <tr>
                <td colSpan={6} className="admin-empty">
                  No payouts stuck in processing. 🎉
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {refunding ? (
        <ReasonDialog
          title="Refund this withdrawal?"
          confirmLabel="Refund"
          onConfirm={async (reason) => {
            const answer = await refundPayout(token, refunding.id, reason);
            setAnswers((all) => ({ ...all, [refunding.id]: answer }));
          }}
          onClose={closeDialog}
          onAuthError={onAuthError}
        >
          {formatNairaMinor(refunding.amountMinor + (refunding.feeMinor ?? 0) + (refunding.stampDutyMinor ?? 0))} goes back to{" "}
          {refunding.customer?.email ?? "the customer"}'s wallet. We ask Flutterwave once more first,
          and stop if it was sent.
        </ReasonDialog>
      ) : null}
    </>
  );
}

function PayoutActions({
  payout,
  answer,
  checking,
  disabled,
  onCheck,
  onRefund,
}: {
  payout: AdminStuckPayout;
  answer?: AdminPayoutAnswer;
  checking: boolean;
  disabled: boolean;
  onCheck: () => void;
  onRefund: () => void;
}) {
  const settled = answer?.state === "sent" || answer?.state === "refunded";
  return (
    <div className="admin-payout-actions">
      {answer ? <output>{answer.message}</output> : null}
      {answer?.canRefund ? (
        <button className="button dark" type="button" onClick={onRefund} disabled={disabled}>
          Refund
        </button>
      ) : settled ? null : (
        <button className="button secondary" type="button" onClick={onCheck} disabled={disabled}>
          {checking ? "Checking…" : answer ? "Check again" : "Check now"}
        </button>
      )}
      {payout.flwTransferId ? (
        <div className="admin-mono admin-sub">ID {payout.flwTransferId}</div>
      ) : null}
    </div>
  );
}
