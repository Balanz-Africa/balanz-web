import { Icon, type IconName } from "../site/Icon";
import { CountUp } from "./CountUp";
import { AccountRows, SAMPLE_TOTAL_NAIRA } from "./sampleAccounts";

// Illustrative Balanz home screen. The hero crops the phone, so the linked banks
// come straight after the total: they are what explains the product.
const TILES: { icon: IconName; label: string }[] = [
  { icon: "plus", label: "Link bank" },
  { icon: "send", label: "Send" },
  { icon: "signal", label: "Data" },
  { icon: "goal", label: "Save" },
];

export function PhoneMock() {
  return (
    <div
      className="lp-phone"
      role="img"
      aria-label="The Balanz app home screen: one total for all your money across three linked banks (GTBank, Kuda and Access Bank) and the Balanz wallet, with the balance of each, and shortcuts for Link bank, Send, Data and Save."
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
          <strong><CountUp to={SAMPLE_TOTAL_NAIRA} /></strong>
          <small>In 3 banks and your wallet</small>
        </div>

        <div className="lp-activity">
          <div className="lp-activity-head">
            Your banks and wallet <span>+ Link bank</span>
          </div>
          <AccountRows />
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
      </div>
    </div>
  );
}
