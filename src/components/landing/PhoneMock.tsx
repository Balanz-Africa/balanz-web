import { Icon, type IconName } from "../site/Icon";

// Illustrative Balanz home screen (mirrors balanzz HomeQuickActions + wallet
// hero). Names and amounts are sample data, not claims.
const TILES: { icon: IconName; label: string }[] = [
  { icon: "signal", label: "Data" },
  { icon: "phone", label: "Airtime" },
  { icon: "goal", label: "Save" },
  { icon: "chart", label: "Insights" },
];

const ACTIVITY: {
  icon: IconName;
  title: string;
  meta: string;
  amount: string;
  status: "success" | "pending";
  label: string;
}[] = [
  { icon: "signal", title: "MTN data · 0803 *** 4512", meta: "Today, 9:12", amount: "−₦1,000", status: "success", label: "Successful" },
  { icon: "bank", title: "Withdrawal to bank", meta: "Today, 8:40", amount: "−₦5,000", status: "pending", label: "Processing" },
  { icon: "goal", title: "Savings · Rent", meta: "Yesterday", amount: "−₦2,500", status: "success", label: "Successful" },
  { icon: "arrowDownLeft", title: "Wallet funded", meta: "Mon, 18:02", amount: "+₦10,000", status: "success", label: "Successful" },
];

export function PhoneMock() {
  return (
    <div
      className="lp-phone"
      role="img"
      aria-label="The Balanz app home screen: wallet balance with Send, Add money and History, shortcuts for Data, Airtime, Save and Insights, and a list of recent activity."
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
              <small>Here's your money today</small>
            </span>
          </span>
          <span className="lp-icon-btn">
            <Icon name="bell" size={16} />
          </span>
        </div>

        <div className="lp-balance">
          <small>Wallet balance</small>
          <strong>₦18,450.00</strong>
          <div className="lp-balance-actions">
            <span>
              <Icon name="send" size={13} strokeWidth={2} /> Send
            </span>
            <span>
              <Icon name="plus" size={13} strokeWidth={2} /> Add money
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
            Recent activity <span>See all</span>
          </div>
          {ACTIVITY.map((a) => (
            <div className="lp-row" key={a.title}>
              <span className="lp-row-icon">
                <Icon name={a.icon} size={15} />
              </span>
              <span className="lp-row-main">
                <strong>{a.title}</strong>
                <small>{a.meta}</small>
              </span>
              <span className="lp-row-side">
                {a.amount}
                <span className={`s-status s-status-${a.status}`}>{a.label}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
