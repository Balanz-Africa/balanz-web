import { Icon } from "../site/Icon";

// Sample data for the illustrations, not claims: the four amounts add up to
// SAMPLE_TOTAL. Logos only identify the bank, as in the app: never add wording
// that suggests a partnership. All can be linked through Mono.
export interface SampleAccount {
  name: string;
  meta: string;
  amount: string;
  /** Bank logo in /public. The wallet has none and shows an icon. */
  logo?: string;
}

export const SAMPLE_TOTAL_NAIRA = 486_200;
export const SAMPLE_TOTAL = "₦486,200.00";

const SAMPLE_ACCOUNTS: SampleAccount[] = [
  { name: "GTBank", meta: "••4512 · Synced", amount: "₦212,450", logo: "/banks/gtbank.png" },
  { name: "Kuda", meta: "••0921 · Synced", amount: "₦155,300", logo: "/banks/kuda.png" },
  { name: "Access Bank", meta: "••7733 · Synced", amount: "₦100,000", logo: "/banks/access.png" },
  { name: "Balanz wallet", meta: "Ready to spend", amount: "₦18,450" },
];

export function AccountRows() {
  return SAMPLE_ACCOUNTS.map(({ name, meta, amount, logo }) => (
    <div className="lp-row" key={name}>
      {logo ? (
        <span className="lp-row-icon lp-bank">
          <img src={logo} alt="" />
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
