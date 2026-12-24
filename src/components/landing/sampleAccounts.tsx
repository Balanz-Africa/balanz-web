import { Icon } from "../site/Icon";

// Sample data for the illustrations, not claims: the four amounts add up to
// SAMPLE_TOTAL. Banks are shown by name and initials only, never their logos,
// so nothing suggests a partnership. All can be linked through Mono.
export interface SampleAccount {
  name: string;
  meta: string;
  amount: string;
  /** Badge text and colour. The wallet has none and shows an icon. */
  badge?: { text: string; color: string };
}

export const SAMPLE_TOTAL = "₦486,200.00";

const SAMPLE_ACCOUNTS: SampleAccount[] = [
  { name: "GTBank", meta: "••4512 · Synced", amount: "₦212,450", badge: { text: "GT", color: "#c2410c" } },
  { name: "Kuda", meta: "••0921 · Synced", amount: "₦155,300", badge: { text: "K", color: "#5b21b6" } },
  { name: "Access Bank", meta: "••7733 · Synced", amount: "₦100,000", badge: { text: "A", color: "#1e3a8a" } },
  { name: "Balanz wallet", meta: "Ready to spend", amount: "₦18,450" },
];

export function AccountRows() {
  return SAMPLE_ACCOUNTS.map(({ name, meta, amount, badge }) => (
    <div className="lp-row" key={name}>
      {badge ? (
        <span className="lp-row-icon lp-bank" style={{ background: badge.color }}>
          {badge.text}
        </span>
      ) : (
        <span className="lp-row-icon">
          <Icon name="wallet" size={15} />
        </span>
      )}
      <span className="lp-row-main">
        <strong>{name}</strong>
        <small>{meta}</small>
      </span>
      <span className="lp-row-side">{amount}</span>
    </div>
  ));
}
