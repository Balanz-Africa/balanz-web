import { formatDate, formatKobo } from "../../lib/format";
import type { BankTransaction } from "../../types/balanz";
import { Icon } from "../site/Icon";
import { AccountsList } from "./AccountsList";
import { useDash } from "./DashboardContext";
import { HideBalanceButton } from "./HideBalanceButton";
import { useLoader } from "./useLoader";
import { ErrorAlert, Skeletons, TileHead } from "./ui";

/** Linked banks (read-only via Mono) and their recent transactions. */
export function AccountsPage() {
  const { api, summary } = useDash();
  const recent = useLoader(() => api<BankTransaction[]>("/transactions/recent"), [api]);
  const bankName = (accountId: string) =>
    summary?.accounts.find((a) => a.id === accountId)?.bankName ?? "Linked account";

  return (
    <div className="ap-grid">
      <section className="ap-tile ap-tile-wide" aria-label="Your accounts">
        <div className="ap-balance-top">
          <TileHead
            icon="bank"
            title="Your accounts"
            body="Linked banks are read-only: Balanz can see them but can't move money out."
          />
          <HideBalanceButton />
        </div>
        <AccountsList />
      </section>

      <section className="ap-tile ap-tile-wide" aria-label="Bank transactions">
        <TileHead icon="clock" title="Recent bank transactions" body="From your linked accounts." />
        {recent.error ? (
          <ErrorAlert message={recent.error} onRetry={recent.reload} />
        ) : recent.loading ? (
          <Skeletons count={3} />
        ) : recent.data && recent.data.length > 0 ? (
          <ul className="ap-activity">
            {recent.data.map((tx) => {
              const incoming = tx.amount_minor > 0;
              return (
                <li key={tx.id}>
                  <span className="ap-icon-well">
                    <Icon name={incoming ? "arrowDownLeft" : "arrowUpRight"} size={16} />
                  </span>
                  <span className="ap-activity-main">
                    <strong>{tx.merchant || tx.description || "Bank transaction"}</strong>
                    <span className="s-caption">
                      {bankName(tx.account_id)} · {formatDate(tx.posted_at)}
                    </span>
                  </span>
                  <span className={`ap-activity-side${incoming ? " ap-amount-in" : ""}`}>
                    {incoming ? "+" : "−"}
                    {formatKobo(Math.abs(tx.amount_minor))}
                  </span>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="s-caption">
            No bank transactions yet. They appear here once you link a bank in the app and it syncs.
          </p>
        )}
      </section>
    </div>
  );
}
