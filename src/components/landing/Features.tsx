import { Icon, type IconName } from "../site/Icon";

// Copy: design/copy/solution.md. Mock amounts and numbers are illustrative.

const NETWORKS = ["MTN", "Airtel", "Glo", "9mobile"];

function TopUpArt() {
  return (
    <div className="lp-tile-art" aria-hidden>
      <div className="lp-topup">
        <div className="lp-field-mock">
          0803 *** 4512
          <span className="s-caption">Recipient</span>
        </div>
        <div className="lp-networks">
          {NETWORKS.map((n, i) => (
            <span key={n} className={i === 0 ? "on" : undefined}>
              {n}
            </span>
          ))}
        </div>
        <div className="lp-pin-confirm">
          Confirm with PIN
          <span className="lp-pin-dots">
            <i />
            <i />
            <i />
            <i />
          </span>
        </div>
      </div>
    </div>
  );
}

const FLOW: { icon: IconName; label: string; wallet?: boolean }[] = [
  { icon: "bank", label: "Fund from your bank" },
  { icon: "wallet", label: "Your Balanz wallet", wallet: true },
  { icon: "send", label: "Send to a friend on Balanz" },
];

function WalletArt() {
  return (
    <div className="lp-tile-art" aria-hidden>
      <ul className="lp-flowlist">
        {FLOW.map((f, i) => (
          <li key={f.label}>
            {i > 0 && <div className="lp-flow-line" />}
            <div className="lp-flow-row">
              <span className={f.wallet ? "lp-flow-step is-wallet" : "lp-flow-step"}>
                <Icon name={f.icon} size={17} />
              </span>
              {f.label}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function GoalArt() {
  const pct = 0.64;
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <div className="lp-tile-art" aria-hidden>
      <div className="lp-goal">
        <svg className="lp-goal-ring" width="92" height="92" viewBox="0 0 92 92">
          <circle cx="46" cy="46" r={r} fill="none" strokeWidth="9" style={{ stroke: "var(--brand-soft)" }} />
          <circle
            cx="46"
            cy="46"
            r={r}
            fill="none"
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={`${c * pct} ${c}`}
            transform="rotate(-90 46 46)"
            style={{ stroke: "var(--brand-strong)" }}
          />
          <text x="46" y="51" textAnchor="middle" style={{ fill: "var(--foreground)", fontSize: 15, fontWeight: 500 }}>
            64%
          </text>
        </svg>
        <div>
          <strong>Rent</strong>
          <span className="s-caption">₦32,000 of ₦50,000</span>
        </div>
      </div>
    </div>
  );
}

const HISTORY: { icon: IconName; title: string; meta: string; amount: string; status: string; label: string }[] = [
  { icon: "bank", title: "Withdrawal to bank", meta: "Today, 8:40 · Ref BLZ-48D2", amount: "−₦5,000", status: "pending", label: "Processing" },
  { icon: "phone", title: "Glo airtime · 0705 *** 9981", meta: "Today, 7:55", amount: "−₦500", status: "success", label: "Successful" },
  { icon: "send", title: "Sent to Kemi on Balanz", meta: "Yesterday", amount: "−₦3,000", status: "success", label: "Successful" },
];

function HistoryArt() {
  return (
    <div className="lp-tile-art" aria-hidden>
      <div className="lp-history">
        {HISTORY.map((h) => (
          <div className="lp-row" key={h.title}>
            <span className="lp-row-icon">
              <Icon name={h.icon} size={16} />
            </span>
            <span className="lp-row-main">
              <strong>{h.title}</strong>
              <small>{h.meta}</small>
            </span>
            <span className="lp-row-side">
              {h.amount}
              <span className={`s-status s-status-${h.status}`}>{h.label}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Features() {
  return (
    <section id="features" className="s-section lp-bento-section" aria-labelledby="features-title">
      <div className="container">
        <div className="lp-section-head">
          <div>
            <span className="s-kicker">What you can do</span>
            <h2 id="features-title" className="s-h2">
              Everyday money, in one app.
            </h2>
          </div>
          <p className="s-lead">
            Keep your spending money, data top-ups and savings in one place you can check
            in seconds.
          </p>
        </div>

        <div className="lp-bento">
          <article className="lp-tile lp-tile-wide lp-tile-row">
            <div className="lp-tile-text">
              <span className="lp-tile-icon">
                <Icon name="signal" size={20} />
              </span>
              <h3 style={{ marginTop: 24 }}>Data and airtime</h3>
              <p>
                For MTN, Airtel, Glo and 9mobile. Buy for your own number or anyone else's,
                straight from your wallet, confirmed with your PIN.
              </p>
            </div>
            <TopUpArt />
          </article>

          <article className="lp-tile">
            <WalletArt />
            <div className="lp-tile-text">
              <h3>One wallet</h3>
              <p>
                Fund it from your bank, send to other Balanz users, and withdraw to your
                Nigerian bank account.
              </p>
            </div>
          </article>

          <article className="lp-tile">
            <GoalArt />
            <div className="lp-tile-text">
              <h3>Savings goals</h3>
              <p>
                Name a goal, move money in from your wallet, watch it fill up. Move it back
                when you need it.
              </p>
            </div>
          </article>

          <article className="lp-tile lp-tile-wide lp-tile-row">
            <div className="lp-tile-text">
              <span className="lp-tile-icon">
                <Icon name="clock" size={20} />
              </span>
              <h3 style={{ marginTop: 24 }}>A history you can read</h3>
              <p>
                Every top-up, transfer and withdrawal in one list, including bank payouts
                that are still processing.
              </p>
            </div>
            <HistoryArt />
          </article>
        </div>
      </div>
    </section>
  );
}
