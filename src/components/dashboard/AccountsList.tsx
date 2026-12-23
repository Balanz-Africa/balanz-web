import { formatKobo, timeAgo } from "../../lib/format";
import { Icon } from "../site/Icon";
import { useBalancePrivacy } from "./balancePrivacy";
import { useDash } from "./DashboardContext";
import { HideBalanceButton } from "./HideBalanceButton";
import { ErrorAlert, Skeletons } from "./ui";

/**
 * Linked bank accounts (read-only, via Mono) plus the Balanz wallet, from
 * GET /accounts/summary. `limit` shows only the first few (Home preview).
 */
export function AccountsList({ limit }: { limit?: number }) {
  const { summary, summaryError, reloadSummary, balance } = useDash();
  const { mask } = useBalancePrivacy();

  if (summaryError) return <ErrorAlert message={summaryError} onRetry={reloadSummary} />;
  if (!summary) return <Skeletons count={2} />;

  const accounts = limit ? summary.accounts.slice(0, limit) : summary.accounts;

  return (
    <>
      <ul className="ap-account-list">
        {accounts.map((acc) => {
          const synced = timeAgo(acc.lastSyncedAt);
          return (
            <li key={acc.id} className="ap-account">
              <span className="ap-icon-well">
                <Icon name="bank" size={16} />
              </span>
              <span className="ap-account-main">
                <strong>
                  {acc.bankName || acc.accountName || "Bank account"}
                  {acc.accountNumber ? ` ${acc.accountNumber}` : ""}
                </strong>
                <span className="s-caption">{synced ? `Synced ${synced}` : "Not synced yet"}</span>
              </span>
              <span className="ap-account-amount">{mask(formatKobo(acc.balance))}</span>
            </li>
          );
        })}
        <li className="ap-account">
          <span className="ap-icon-well">
            <Icon name="wallet" size={16} />
          </span>
          <span className="ap-account-main">
            <strong>Balanz wallet</strong>
            <span className="s-caption">Ready to spend</span>
          </span>
          <span className="ap-account-amount">{mask(balance?.balanceFormatted ?? "—")}</span>
        </li>
      </ul>
      {summary.accounts.length === 0 && (
        <div className="s-alert" role="note">
          <Icon name="info" size={18} />
          <span>
            Link your banks in the Balanz app to see every balance and transaction here, with
            one total.
          </span>
        </div>
      )}
    </>
  );
}

/** The gradient "All your money" card: linked banks + wallet. */
export function AllMoneyHero() {
  const { summary, balance, balanceError, refreshBalance, user, onVerifyEmail } = useDash();
  const { mask } = useBalancePrivacy();
  const linkedCount = summary?.accounts.length ?? 0;
  // Until the summary arrives (or if it fails) show the wallet alone rather
  // than a wrong total.
  const total =
    summary && balance
      ? formatKobo(summary.totalBalance + balance.balanceMinor)
      : balance?.balanceFormatted ?? "";
  const caption = summary
    ? linkedCount > 0
      ? `Across ${linkedCount} linked account${linkedCount === 1 ? "" : "s"} and your Balanz wallet`
      : "Your Balanz wallet. Link your banks in the app to see them here too."
    : "Your Balanz wallet";

  return (
    <section className="ap-balance" aria-label="All your money">
      <div>
        <div className="ap-balance-top">
          <small>All your money</small>
          <HideBalanceButton />
        </div>
        <strong>{balance ? mask(total) : "—"}</strong>
        <small className="ap-balance-caption">
          {!balance && balanceError ? (
            <>
              {balanceError}{" "}
              <button type="button" className="ap-link" onClick={() => refreshBalance().catch(() => undefined)}>
                Try again
              </button>
            </>
          ) : (
            caption
          )}
        </small>
      </div>
      <div className="ap-balance-side">
        {balance?.isFrozen ? (
          <span className="s-status s-status-failed">Wallet frozen</span>
        ) : user.isVerified ? (
          <span className="s-status s-status-success">Email verified</span>
        ) : (
          <>
            <span className="s-status s-status-pending">Email not verified</span>
            <button type="button" className="s-btn s-btn-secondary" onClick={onVerifyEmail}>
              Verify email
            </button>
          </>
        )}
      </div>
    </section>
  );
}
