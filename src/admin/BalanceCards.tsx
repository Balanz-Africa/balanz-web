import { useCallback, useEffect, useState } from "react";
import { Landmark, RefreshCw, ShieldCheck, Smartphone } from "lucide-react";
import { ApiError } from "../lib/api";
import { getFlutterwaveBalance, getVtpassBalance, getWithdrawableFunds } from "./adminApi";
import { formatNairaMinor } from "./format";

/** Below these, payouts / VTU purchases are at risk of failing: say so. */
const LOW_FLUTTERWAVE_NAIRA = 50_000;
const LOW_VTPASS_NAIRA = 20_000;

interface Reading {
  formatted: string;
  fetchedAt: string;
  note?: string;
  /** Something needs doing: shown instead of the note. */
  warning?: string;
  /** The warning is about customers' money: show it in red. */
  urgent?: boolean;
}

interface BalanceCardProps {
  label: string;
  provider: string;
  icon: typeof Landmark;
  main?: boolean;
  read: () => Promise<Reading>;
  onAuthError: () => void;
}

const updatedAt = (iso: string) =>
  `Updated ${new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`;

/** One figure with its own refresh. `main` gets the brand gradient, like the user's balance card. */
function BalanceCard({ label, provider, icon: Icon, main, read, onAuthError }: BalanceCardProps) {
  const [reading, setReading] = useState<Reading | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setReading(await read());
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return onAuthError();
      setError(err instanceof ApiError ? err.message : `Could not reach ${provider}.`);
    } finally {
      setLoading(false);
    }
  }, [read, provider, onAuthError]);

  useEffect(() => {
    load();
  }, [load]);

  const warning = reading?.warning;
  const meta = error
    ? error
    : warning
      ? warning
      : reading
        ? [reading.note, updatedAt(reading.fetchedAt)].filter(Boolean).join(" · ")
        : "Loading…";

  return (
    <section
      className={`admin-balance${main ? " is-main" : ""}${warning ? " is-low" : ""}${error || reading?.urgent ? " is-error" : ""}`}
      aria-label={label}
    >
      <div className="admin-balance-icon" aria-hidden="true">
        <Icon size={18} />
      </div>
      <div className="admin-balance-body">
        <span className="admin-balance-label">{label}</span>
        <strong className="admin-balance-value">
          {error ? "Unavailable" : reading ? reading.formatted : "…"}
        </strong>
        <span className="admin-balance-meta">{meta}</span>
      </div>
      <button
        className="admin-icon-button"
        type="button"
        onClick={load}
        disabled={loading}
        aria-label={`Refresh ${label}`}
      >
        <RefreshCw size={15} className={loading ? "admin-spin" : undefined} aria-hidden="true" />
      </button>
    </section>
  );
}

interface BalanceCardsProps {
  token: string;
  onAuthError: () => void;
}

/**
 * Our provider floats, Flutterwave (funding and payouts) and VTpass (data,
 * airtime, bills), and how much of the first is ours to take out.
 */
export default function BalanceCards({ token, onAuthError }: BalanceCardsProps) {
  const readFlutterwave = useCallback(async (): Promise<Reading> => {
    const b = await getFlutterwaveBalance(token);
    return {
      formatted: b.availableFormatted,
      fetchedAt: b.fetchedAt,
      warning:
        b.availableNaira < LOW_FLUTTERWAVE_NAIRA ? "Running low. Top up for payouts." : undefined,
      note: b.ledgerNaira !== b.availableNaira ? `Ledger ${b.ledgerFormatted}` : undefined,
    };
  }, [token]);

  const readVtpass = useCallback(async (): Promise<Reading> => {
    const b = await getVtpassBalance(token);
    return {
      formatted: b.balanceFormatted,
      fetchedAt: b.fetchedAt,
      warning:
        b.balanceNaira < LOW_VTPASS_NAIRA ? "Running low. Top up for purchases." : undefined,
    };
  }, [token]);

  const readFunds = useCallback(async (): Promise<Reading> => {
    const f = await getWithdrawableFunds(token);
    const owed = `Owed to customers: ${formatNairaMinor(f.owedMinor)}`;
    return {
      formatted: formatNairaMinor(f.safeMinor),
      fetchedAt: f.fetchedAt,
      note: [
        f.inProgressMinor > 0
          ? `${owed}, plus ${formatNairaMinor(f.inProgressMinor)} in progress`
          : owed,
        f.stampDutyMinor > 0 && `Stamp duty for the government: ${formatNairaMinor(f.stampDutyMinor)}`,
      ]
        .filter(Boolean)
        .join(" · "),
      warning:
        f.shortMinor > 0
          ? `${owed}. Flutterwave is ${formatNairaMinor(f.shortMinor)} short of that. New deposits can take a day to arrive there; if it stays short, top up.`
          : undefined,
      urgent: f.shortMinor > 0,
    };
  }, [token]);

  return (
    <div className="admin-balances">
      <BalanceCard
        main
        label="Flutterwave balance"
        provider="Flutterwave"
        icon={Landmark}
        read={readFlutterwave}
        onAuthError={onAuthError}
      />
      <BalanceCard
        label="Safe to withdraw"
        provider="the server"
        icon={ShieldCheck}
        read={readFunds}
        onAuthError={onAuthError}
      />
      <BalanceCard
        label="VTpass balance"
        provider="VTpass"
        icon={Smartphone}
        read={readVtpass}
        onAuthError={onAuthError}
      />
    </div>
  );
}
