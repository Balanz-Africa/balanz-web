import { m } from "framer-motion";
import { Icon, type IconName } from "../site/Icon";
import { useGrow, useRise } from "../site/motion";
import { AccountRows } from "./sampleAccounts";
import { naira, SAMPLE_AMOUNTS, total } from "./sampleData";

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
  const grow = useGrow();
  const pct = 0.64;
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <div className="lp-tile-art" aria-hidden>
      <div className="lp-goal">
        <svg className="lp-goal-ring" width="92" height="92" viewBox="0 0 92 92">
          <circle cx="46" cy="46" r={r} fill="none" strokeWidth="9" style={{ stroke: "var(--brand-soft)" }} />
          <g transform="rotate(-90 46 46)">
            <m.circle
              cx="46"
              cy="46"
              r={r}
              fill="none"
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={c}
              style={{ stroke: "var(--brand-strong)" }}
              {...grow({ strokeDashoffset: c }, { strokeDashoffset: c * (1 - pct) })}
            />
          </g>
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

function AccountsArt() {
  return (
    <div className="lp-tile-art" aria-hidden>
      <div className="lp-history">
        <div className="lp-accounts-total">
          <span className="s-caption">All your money</span>
          <strong>{naira(total(SAMPLE_AMOUNTS), true)}</strong>
        </div>
        <AccountRows />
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
  const grow = useGrow();
  return (
    <div className="lp-tile-art" aria-hidden>
      <div className="lp-insight-bars">
        {BARS.map((b, i) => (
          <span key={b.label}>
            <m.i
              style={{ height: `${Math.round(b.pct * 100)}%`, originY: 1 }}
              {...grow({ scaleY: 0 }, { scaleY: 1 }, i)}
            />
            <small>{b.label}</small>
          </span>
        ))}
      </div>
    </div>
  );
}

export function Features() {
  const rise = useRise();
  return (
    <section id="features" className="s-section lp-bento-section" aria-labelledby="features-title">
      <div className="container">
        <m.div className="lp-section-head" {...rise()}>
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
        </m.div>

        <div className="lp-bento">
          <m.article className="lp-tile lp-tile-wide lp-tile-row" {...rise()}>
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
          </m.article>

          <m.article className="lp-tile" {...rise(0)}>
            <WalletArt />
            <div className="lp-tile-text">
              <h3>Balanz wallet</h3>
              <p>
                Fund it from your bank, send to other Balanz users, and withdraw to your
                Nigerian bank account.
              </p>
            </div>
          </m.article>

          <m.article className="lp-tile" {...rise(1)}>
            <TopUpArt />
            <div className="lp-tile-text">
              <h3>Data and airtime</h3>
              <p>
                For MTN, Airtel, Glo and 9mobile, paid from your wallet and confirmed with
                your PIN.
              </p>
            </div>
          </m.article>

          <m.article className="lp-tile" {...rise(0)}>
            <GoalArt />
            <div className="lp-tile-text">
              <h3>Savings goals</h3>
              <p>
                Name a goal, move money in from your wallet, watch it fill up. Move it back
                when you need it.
              </p>
            </div>
          </m.article>

          <m.article className="lp-tile" {...rise(1)}>
            <InsightsArt />
            <div className="lp-tile-text">
              <h3 className="lp-tile-title-row">
                Insights
                <span className="s-status s-status-pending">Coming soon</span>
              </h3>
              <p>See where your money goes, by category and over time.</p>
            </div>
          </m.article>
        </div>
      </div>
    </section>
  );
}
