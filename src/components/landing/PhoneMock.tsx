import { Icon, type IconName } from "../site/Icon";

// Illustrative Balanz home screen: one total across linked bank accounts and the
// Balanz wallet (mirrors balanzz accounts + wallet). Account names, numbers and
// amounts are sample data, not claims. Generic names, no bank logos.
const TILES: { icon: IconName; label: string }[] = [
  { icon: "plus", label: "Link bank" },
  { icon: "send", label: "Send" },
  { icon: "signal", label: "Data" },
  { icon: "goal", label: "Save" },
];

const ACCOUNTS: { icon: IconName; title: string; meta: string; amount: string }[] = [
  { icon: "bank", title: "Salary ••4512", meta: "Synced 2 min ago", amount: "₦312,450" },
  { icon: "bank", title: "Savings ••0921", meta: "Synced 2 min ago", amount: "₦155,300" },
  { icon: "wallet", title: "Balanz wallet", meta: "Ready to spend", amount: "₦18,450" },
];

export function PhoneMock() {
  return (
    <div
      className="lp-phone"
      role="img"
      aria-label="The Balanz app home screen: one total for all your money across three accounts, shortcuts for Link bank, Send, Data and Save, and a list of linked bank accounts plus the Balanz wallet."
    >
      <div className="lp-phone-screen" aria-hidden>
        <div className="lp-phone-status">
          <span>9:41</span>
          <span className="lp-phone-notch" />
          <span className="lp-phone-bars">
            <i style={{ height: 4 }} />
            <i style={{ height: 6 }} />
            <i style={{ height: 8 }} />
            <i style={{ height: 10 }} />
          </span>
        </div>

        <div className="lp-phone-greet">
          <span>
            <span className="lp-avatar">T</span>
            <span>
              <strong>Hi, Tolu</strong>
              <small>Here's all your money today</small>
            </span>
          </span>
          <span className="lp-icon-btn">
            <Icon name="bell" size={16} />
          </span>
        </div>

        <div className="lp-balance">
          <small>All your money</small>
          <strong>₦486,200.00</strong>
          <small>Across 3 accounts</small>
          <div className="lp-balance-actions">
            <span>
              <Icon name="plus" size={13} strokeWidth={2} /> Add money
            </span>
            <span>
              <Icon name="arrowUpRight" size={13} strokeWidth={2} /> Withdraw
            </span>
            <span>
              <Icon name="clock" size={13} strokeWidth={2} /> History
            </span>
          </div>
        </div>

        <div className="lp-tiles">
          {TILES.map((t) => (
            <span key={t.label}>
              <i>
                <Icon name={t.icon} size={16} />
              </i>
              {t.label}
            </span>
          ))}
        </div>

        <div className="lp-activity">
          <div className="lp-activity-head">
            Your accounts <span>Manage</span>
          </div>
          {ACCOUNTS.map((a) => (
            <div className="lp-row" key={a.title}>
              <span className="lp-row-icon">
                <Icon name={a.icon} size={15} />
              </span>
              <span className="lp-row-main">
                <strong>{a.title}</strong>
                <small>{a.meta}</small>
              </span>
              <span className="lp-row-side">{a.amount}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
