import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, RefreshCw, Wallet } from "lucide-react";
import { ApiError } from "../lib/api";
import { getVtpassBalance } from "./adminApi";
import type { VtpassBalance } from "./types";

/** Below this float, VTU purchases are at risk of failing — flag it. */
const LOW_BALANCE_NAIRA = 20_000;

interface VtpassBalanceCardProps {
  token: string;
  onAuthError: () => void;
}

/** Our VTpass wallet float, shown above every admin tab. */
export default function VtpassBalanceCard({
  token,
  onAuthError,
}: VtpassBalanceCardProps) {
  const [balance, setBalance] = useState<VtpassBalance | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setBalance(await getVtpassBalance(token));
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return onAuthError();
      setError(
        err instanceof ApiError ? err.message : "Could not reach VTpass.",
      );
    } finally {
      setLoading(false);
    }
  }, [token, onAuthError]);

  useEffect(() => {
    load();
  }, [load]);

  const low = balance !== null && balance.balanceNaira < LOW_BALANCE_NAIRA;

  return (
    <section
      className={`admin-balance${low ? " is-low" : ""}${error ? " is-error" : ""}`}
      aria-label="VTpass wallet balance"
    >
      <div className="admin-balance-icon" aria-hidden="true">
        {low || error ? <AlertTriangle size={20} /> : <Wallet size={20} />}
      </div>
      <div className="admin-balance-body">
        <span className="admin-balance-label">VTpass balance</span>
        <strong className="admin-balance-value">
          {error ? "Unavailable" : balance ? balance.balanceFormatted : "…"}
        </strong>
        <span className="admin-balance-meta">
          {error
            ? error
            : low
              ? "Low float — top up VTpass before purchases start failing."
              : balance
                ? `Updated ${new Date(balance.fetchedAt).toLocaleTimeString()}`
                : "Loading…"}
        </span>
      </div>
      <button
        className="admin-icon-button"
        type="button"
        onClick={load}
        disabled={loading}
        aria-label="Refresh VTpass balance"
      >
        <RefreshCw
          size={16}
          className={loading ? "admin-spin" : undefined}
          aria-hidden="true"
        />
      </button>
    </section>
  );
}
