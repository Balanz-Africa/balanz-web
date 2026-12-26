import { describeTx, formatDate, signedAmount } from "../../lib/format";
import type { DashSection } from "../../lib/routing";
import type { WalletTx } from "../../types/balanz";
import { Icon, type IconName } from "../site/Icon";
import { AccountsList, AllMoneyHero } from "./AccountsList";
import { AccountNumberStrip } from "./AccountNumber";
import { useDash } from "./DashboardContext";
import { useLoader } from "./useLoader";
import { DashLink, ErrorAlert, Skeletons, TileHead } from "./ui";

const QUICK: { label: string; icon: IconName; section: DashSection; sub?: string }[] = [
  { label: "Add money", icon: "plus", section: "wallet" },
  { label: "Send", icon: "send", section: "wallet", sub: "send" },
  { label: "Data", icon: "signal", section: "pay" },
  { label: "Airtime", icon: "phone", section: "pay", sub: "airtime" },
];
// Same four as the app's Home. Withdraw lives under Wallet → Withdraw.

/** A list of wallet ledger entries (used by Home and Wallet → History). */
export function WalletTxList({ items }: { items: WalletTx[] }) {
  return (
    <ul className="ap-activity">
      {items.map((tx) => {
        const d = describeTx(tx.type, tx.description);
        return (
          <li key={tx.id}>
            <span className="ap-icon-well">
              <Icon name={d.icon} size={16} />
            </span>
            <span className="ap-activity-main">
              <strong>{d.label}</strong>
              <span className="s-caption">
                {[d.detail && d.detail !== d.label ? d.detail : "", formatDate(tx.createdAt)]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </span>
            <span className={`ap-activity-side${d.direction === "in" ? " ap-amount-in" : ""}`}>
              {signedAmount(tx.amountFormatted, d.direction)}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export function HomePage() {
  const { api } = useDash();
  const activity = useLoader(() => api<WalletTx[]>("/wallet/transactions?limit=5"), [api]);

  return (
    <>
      <AllMoneyHero />

      <AccountNumberStrip />

      <nav className="ap-quick" aria-label="Quick actions">
        {QUICK.map((q) => (
          <DashLink key={q.label} section={q.section} sub={q.sub}>
            <span className="ap-icon-well">
              <Icon name={q.icon} size={18} />
            </span>
            {q.label}
          </DashLink>
        ))}
      </nav>

      <div className="ap-grid">
        <section className="ap-tile" aria-label="Your accounts">
          <div className="ap-section-title">
            <TileHead icon="bank" title="Your accounts" />
            <DashLink section="accounts">See all</DashLink>
          </div>
          <AccountsList limit={3} />
        </section>

        <section className="ap-tile" aria-label="Recent activity">
          <div className="ap-section-title">
            <TileHead icon="clock" title="Recent activity" />
            <DashLink section="wallet" sub="history">See all</DashLink>
          </div>
          {activity.error ? (
            <ErrorAlert message={activity.error} onRetry={activity.reload} />
          ) : activity.loading ? (
            <Skeletons count={3} />
          ) : activity.data && activity.data.length > 0 ? (
            <WalletTxList items={activity.data} />
          ) : (
            <p className="s-caption">
              No wallet activity yet. Add money to your wallet to get started.
            </p>
          )}
        </section>
      </div>
    </>
  );
}
