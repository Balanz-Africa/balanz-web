import { useEffect, useState } from "react";
import type { AccountNumber } from "../../types/balanz";
import { Icon } from "../site/Icon";
import { useDash } from "./DashboardContext";
import { useAccountNumber } from "./useAccountNumber";

/** The number with Copy, then the bank and name to pick when sending. */
export function AccountNumberDetails({ account }: { account: AccountNumber }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copy = () =>
    navigator.clipboard.writeText(account.accountNumber ?? "").then(
      () => setCopied(true),
      () => setCopied(false),
    );

  return (
    <div className="ap-transfer">
      <span className="ap-transfer-number">
        {account.accountNumber}
        <button type="button" className="s-btn s-btn-ghost" onClick={() => void copy()}>
          <Icon name={copied ? "check" : "copy"} size={16} />
          {copied ? "Copied" : "Copy"}
        </button>
      </span>
      <span className="s-caption">
        {[account.bankName, account.accountName].filter(Boolean).join(" · ")}
      </span>
    </div>
  );
}

/** On Home: the number, or what to do to get one. Nothing while it's off. */
export function AccountNumberStrip() {
  const { api, onVerifyId } = useDash();
  const { account } = useAccountNumber(api);
  if (!account || account.status === "off") return null;

  return (
    <section className="ap-tile ap-tile-wide ap-number-strip" aria-label="Your account number">
      <span className="ap-icon-well">
        <Icon name={account.status === "needs_id" ? "lock" : "bank"} size={18} />
      </span>
      {account.status === "ready" ? (
        <div className="ap-activity-main">
          <strong>Your account number</strong>
          <AccountNumberDetails account={account} />
        </div>
      ) : account.status === "creating" ? (
        <span role="status">We're setting up your account number.</span>
      ) : (
        <>
          <span className="ap-activity-main">
            <strong>Verify to get your account number</strong>
            <span className="s-caption">Use your NIN or BVN. Then anyone can send you money.</span>
          </span>
          <button type="button" className="s-btn s-btn-secondary" onClick={onVerifyId}>
            Verify
          </button>
        </>
      )}
    </section>
  );
}
