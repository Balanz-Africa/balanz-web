import { Icon } from "../site/Icon";
import { naira, SAMPLE_ACCOUNTS, SAMPLE_AMOUNTS, type SampleAccount } from "./sampleData";

export function AccountIcon({ account }: { account: SampleAccount }) {
  return account.logo ? (
    <span className="lp-row-icon lp-bank">
      <img src={account.logo} alt="" />
    </span>
  ) : (
    <span className="lp-row-icon">
      <Icon name="wallet" size={15} />
    </span>
  );
}

export function AccountRows() {
  return SAMPLE_ACCOUNTS.map((account) => (
    <div className="lp-row" key={account.id}>
      <AccountIcon account={account} />
      <span className="lp-row-main">
        <strong>{account.name}</strong>
        <small>{account.meta}</small>
      </span>
      <span className="lp-row-side">{naira(SAMPLE_AMOUNTS[account.id] ?? 0)}</span>
    </div>
  ));
}
