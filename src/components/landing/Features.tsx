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

// Linked accounts + wallet, one total. Generic names, sample amounts.
const ACCOUNTS: { icon: IconName; title: string; meta: string; amount: string }[] = [
  { icon: "bank", title: "Salary ••4512", meta: "Synced 2 min ago", amount: "₦312,450" },
  { icon: "bank", title: "Savings ••0921", meta: "Synced 2 min ago", amount: "₦155,300" },
  { icon: "wallet", title: "Balanz wallet", meta: "Ready to spend", amount: "₦18,450" },
];

function AccountsArt() {
  return (
    <div className="lp-tile-art" aria-hidden>
      <div className="lp-history">
        <div className="lp-accounts-total">
          <span className="s-caption">All your money</span>
          <strong>₦486,200.00</strong>
        </div>
        {ACCOUNTS.map((a) => (
          <div className="lp-row" key={a.title}>
            <span className="lp-row-icon">
              <Icon name={a.icon} size={16} />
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
  );
}

// Illustrative monthly spend by category; Insights is not live yet.
const BARS = [
  { label: "Food", pct: 0.82 },
  { label: "Transport", pct: 0.55 },
  { label: "Data", pct: 0.38 },
  { label: "Bills", pct: 0.64 },
];

function InsightsArt() {
  return (
    <div className="lp-tile-art" aria-hidden>
      <div className="lp-insight-bars">
        {BARS.map((b) => (
          <span key={b.label}>
            <i style={{ height: `${Math.round(b.pct * 100)}%` }} />
            <small>{b.label}</small>
          </span>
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
              Everything you own, one screen.
            </h2>
          </div>
          <p className="s-lead">
            Link your banks to see the full picture, then use your Balanz wallet for the
            everyday stuff.
          </p>
        </div>

        <div className="lp-bento">
          <article className="lp-tile lp-tile-wide lp-tile-row">
            <div className="lp-tile-text">
              <span className="lp-tile-icon">
                <Icon name="bank" size={20} />
              </span>
              <h3 style={{ marginTop: 24 }}>All your accounts</h3>
              <p>
                Link your Nigerian bank accounts and see every balance and transaction in
                one list, with one total at the top. Balances and transactions sync from
                your bank.
              </p>
            </div>
            <AccountsArt />
          </article>

          <article className="lp-tile">
            <WalletArt />
            <div className="lp-tile-text">
              <h3>Balanz wallet</h3>
              <p>
                Fund it from your bank, send to other Balanz users, and withdraw to your
                Nigerian bank account.
              </p>
            </div>
          </article>

          <article className="lp-tile">
            <TopUpArt />
            <div className="lp-tile-text">
              <h3>Data and airtime</h3>
              <p>
                For MTN, Airtel, Glo and 9mobile, paid from your wallet and confirmed with
                your PIN.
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

          <article className="lp-tile">
            <InsightsArt />
            <div className="lp-tile-text">
              <h3 className="lp-tile-title-row">
                Insights
                <span className="s-status s-status-pending">Coming soon</span>
              </h3>
              <p>See where your money goes, by category and over time.</p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
