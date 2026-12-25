import { useCallback, useState, type FormEvent } from "react";
import { Search } from "lucide-react";
import { ApiError } from "../lib/api";
import { describeTx, signedAmount } from "../lib/format";
import { findCustomer, setCustomerFrozen } from "./adminApi";
import { formatDate, formatNairaMinor } from "./format";
import ReasonDialog from "./ReasonDialog";
import type { AdminCustomerDetail } from "./types";

const LEVELS: Record<string, string> = {
  tier_0: "No ID yet",
  tier_1: "Tier 1",
  tier_2: "Tier 2",
  tier_3: "Tier 3",
};

const ACTIONS: Record<string, string> = {
  admin_wallet_freeze: "Wallet frozen",
  admin_wallet_unfreeze: "Wallet unfrozen",
  admin_payout_refund: "Withdrawal refunded",
};

interface CustomersProps {
  token: string;
  onAuthError: () => void;
}

/** Find one customer by email, see their money, and freeze or unfreeze their wallet. */
export default function Customers({ token, onAuthError }: CustomersProps) {
  const [email, setEmail] = useState("");
  const [customer, setCustomer] = useState<AdminCustomerDetail | null>(null);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);

  const search = async (event: FormEvent) => {
    event.preventDefault();
    setSearching(true);
    setError(null);
    setCustomer(null);
    try {
      setCustomer(await findCustomer(token, email.trim()));
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return onAuthError();
      setError(err instanceof ApiError ? err.message : "Could not look them up. Try again.");
    } finally {
      setSearching(false);
    }
  };

  const closeDialog = useCallback(() => setConfirming(false), []);
  const frozen = customer?.wallet?.frozen ?? false;

  const toggleFrozen = async (reason: string) => {
    if (!customer) return;
    await setCustomerFrozen(token, customer.id, !frozen, reason);
    // It worked: a failed refresh must not look like a failed freeze.
    const fresh = await findCustomer(token, customer.email).catch(() => null);
    setCustomer(
      fresh ?? {
        ...customer,
        wallet: customer.wallet && { ...customer.wallet, frozen: !frozen },
      },
    );
  };

  return (
    <>
      <div className="admin-main-head">
        <div>
          <span className="eyebrow">Support</span>
          <h1>Customers</h1>
        </div>
      </div>

      <form className="admin-search" onSubmit={search} role="search">
        <label className="admin-field">
          <span>Customer's email</span>
          <input
            className="admin-input"
            type="email"
            required
            autoComplete="off"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <button className="button dark" type="submit" disabled={searching}>
          <Search size={16} aria-hidden="true" />
          {searching ? "Looking…" : "Find"}
        </button>
      </form>
      {error ? <output className="admin-error">{error}</output> : null}

      {customer ? (
        <div className="tr-stack">
          <section className="tr-card" aria-label="Customer">
            <div className="admin-customer-head">
              <div>
                <h2 className="tr-title">{customer.name ?? customer.email}</h2>
                <div className="admin-sub">
                  {customer.name ? `${customer.email} · ` : ""}Joined {formatDate(customer.joinedAt)}
                </div>
              </div>
              {customer.wallet && !customer.closed ? (
                <button
                  className="button secondary"
                  type="button"
                  onClick={() => setConfirming(true)}
                >
                  {frozen ? "Unfreeze wallet" : "Freeze wallet"}
                </button>
              ) : null}
            </div>
            <dl className="admin-facts">
              <div>
                <dt>Balance</dt>
                <dd>{customer.wallet ? formatNairaMinor(customer.wallet.balanceMinor) : "No wallet yet"}</dd>
              </div>
              <div>
                <dt>Savings</dt>
                <dd>{formatNairaMinor(customer.savings.savedMinor)}</dd>
              </div>
              <div>
                <dt>Wallet</dt>
                <dd>
                  {customer.closed ? "Account closed" : !customer.wallet ? "—" : frozen ? "Frozen" : "Active"}
                </dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>{customer.emailConfirmed ? "Confirmed" : "Not confirmed"}</dd>
              </div>
              <div>
                <dt>ID level</dt>
                <dd>{LEVELS[customer.level] ?? customer.level}</dd>
              </div>
            </dl>
          </section>

          {customer.actions.length > 0 ? (
            <section className="tr-card" aria-label="What admins did">
              <h2 className="tr-title">What admins did</h2>
              <ul className="admin-log">
                {customer.actions.map((a) => (
                  <li key={a.id}>
                    <div className="admin-strong">{ACTIONS[a.action] ?? a.action}</div>
                    <div>{a.reason}</div>
                    <div className="admin-sub">
                      {a.adminEmail} · {formatDate(a.at)}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <div className="admin-table-wrap">
            <table className="admin-table admin-table--dense admin-table--cards">
              <thead>
                <tr>
                  <th>Latest activity</th>
                  <th className="admin-num">Amount</th>
                  <th className="admin-num">Balance after</th>
                  <th>When</th>
                </tr>
              </thead>
              <tbody>
                {customer.activity.map((entry) => {
                  const tx = describeTx(entry.type, entry.description ?? undefined);
                  return (
                    <tr key={entry.id}>
                      <td>
                        <div className="admin-strong">{tx.label}</div>
                        {tx.detail ? <div className="admin-sub">{tx.detail}</div> : null}
                        <div className="admin-mono admin-sub">{entry.reference}</div>
                      </td>
                      <td className="admin-num" data-label="Amount">
                        {signedAmount(formatNairaMinor(entry.amountMinor), tx.direction)}
                      </td>
                      <td className="admin-num" data-label="Balance after">
                        {formatNairaMinor(entry.balanceAfterMinor)}
                      </td>
                      <td data-label="When">{formatDate(entry.at)}</td>
                    </tr>
                  );
                })}
                {customer.activity.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="admin-empty">
                      No money in or out yet.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {confirming && customer ? (
        <ReasonDialog
          title={frozen ? "Unfreeze this wallet?" : "Freeze this wallet?"}
          confirmLabel={frozen ? "Unfreeze wallet" : "Freeze wallet"}
          onConfirm={toggleFrozen}
          onClose={closeDialog}
          onAuthError={onAuthError}
        >
          {frozen
            ? `${customer.email} will be able to use their money again.`
            : `${customer.email} won't be able to send, withdraw, buy or save until you unfreeze it. They can still sign in, and their money stays where it is.`}
        </ReasonDialog>
      ) : null}
    </>
  );
}
