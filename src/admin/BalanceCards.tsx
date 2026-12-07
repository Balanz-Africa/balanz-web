import { useCallback, useEffect, useState } from "react";
import { Landmark, RefreshCw, Smartphone } from "lucide-react";
import { ApiError } from "../lib/api";
import { getFlutterwaveBalance, getVtpassBalance } from "./adminApi";

/** Below these, payouts / VTU purchases are at risk of failing: say so. */
const LOW_FLUTTERWAVE_NAIRA = 50_000;
const LOW_VTPASS_NAIRA = 20_000;

interface Reading {
  naira: number;
  formatted: string;
  fetchedAt: string;
  note?: string;
}

interface BalanceCardProps {
  label: string;
  provider: string;
  icon: typeof Landmark;
  main?: boolean;
  lowBelow: number;
  lowNote: string;
  read: () => Promise<Reading>;
  onAuthError: () => void;
}

const updatedAt = (iso: string) =>
  `Updated ${new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`;

/** One provider balance. `main` gets the brand gradient, like the user's balance card. */
function BalanceCard({ label, provider, icon: Icon, main, lowBelow, lowNote, read, onAuthError }: BalanceCardProps) {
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

  const low = reading !== null && reading.naira < lowBelow;
  const meta = error
    ? error
    : low
      ? lowNote
      : reading
        ? [reading.note, updatedAt(reading.fetchedAt)].filter(Boolean).join(" · ")
        : "Loading…";

  return (
    <section
      className={`admin-balance${main ? " is-main" : ""}${low ? " is-low" : ""}${error ? " is-error" : ""}`}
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

/** Our provider floats: Flutterwave (funding and payouts) and VTpass (data, airtime, bills). */
export default function BalanceCards({ token, onAuthError }: BalanceCardsProps) {
  const readFlutterwave = useCallback(async (): Promise<Reading> => {
    const b = await getFlutterwaveBalance(token);
    return {
      naira: b.availableNaira,
      formatted: b.availableFormatted,
      fetchedAt: b.fetchedAt,
      note: b.ledgerNaira !== b.availableNaira ? `Ledger ${b.ledgerFormatted}` : undefined,
    };
  }, [token]);

  const readVtpass = useCallback(async (): Promise<Reading> => {
    const b = await getVtpassBalance(token);
    return { naira: b.balanceNaira, formatted: b.balanceFormatted, fetchedAt: b.fetchedAt };
  }, [token]);

  return (
    <div className="admin-balances">
      <BalanceCard
        main
        label="Flutterwave balance"
        provider="Flutterwave"
        icon={Landmark}
        lowBelow={LOW_FLUTTERWAVE_NAIRA}
        lowNote="Running low. Top up for payouts."
        read={readFlutterwave}
        onAuthError={onAuthError}
      />
      <BalanceCard
        label="VTpass balance"
        provider="VTpass"
        icon={Smartphone}
        lowBelow={LOW_VTPASS_NAIRA}
        lowNote="Running low. Top up for purchases."
        read={readVtpass}
        onAuthError={onAuthError}
      />
    </div>
  );
}
