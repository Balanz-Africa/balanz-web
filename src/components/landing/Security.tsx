import { m } from "framer-motion";
import { Icon, type IconName } from "../site/Icon";
import { useRise } from "../site/motion";

// Copy: design/copy/security.md. Only protections the app actually has
// (see balanzz + balanz-backend): PIN on payments, 30-minute lockout,
// biometric unlock, email verification before moving money.
// Read-only bank links: the Mono integration only reads balances and
// transactions (no Mono payment calls in balanz-backend).
const ROWS: { icon: IconName; title: string; body: string }[] = [
  {
    icon: "bank",
    title: "Read-only bank links",
    body: "Balanz can see your linked balances and transactions, but can't move money out of those accounts.",
  },
  {
    icon: "lock",
    title: "PIN on every payment",
    body: "Transfers, top-ups and withdrawals from your Balanz wallet all need your 4-digit transaction PIN.",
  },
  {
    icon: "clock",
    title: "Lockout after wrong guesses",
    body: "Too many wrong PIN attempts lock it for 30 minutes.",
  },
  {
    icon: "faceScan",
    title: "Fingerprint or face unlock",
    body: "Require your biometrics to open the app.",
  },
  {
    icon: "mail",
    title: "Email-verified accounts",
    body: "You confirm your email before you can move money.",
  },
];

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", ""];

function Keypad() {
  const rise = useRise();
  return (
    <m.div
      {...rise(1)}
      className="lp-keypad"
      role="img"
      aria-label="PIN keypad showing the PIN locked for 30 minutes after too many wrong attempts."
    >
      <div aria-hidden>
        <p className="lp-keypad-title">Enter transaction PIN</p>
        <div className="lp-keypad-dots">
          <i className="on" />
          <i className="on" />
          <i className="on" />
          <i />
        </div>
        <span className="lp-lock">
          <span className="s-status s-status-pending">PIN locked · try again in 30:00</span>
        </span>
        <div className="lp-keys">
          {KEYS.map((k, i) => (
            <span key={i} className={k ? undefined : "blank"}>
              {k}
            </span>
          ))}
        </div>
      </div>
    </m.div>
  );
}

export function Security() {
  const rise = useRise();
  return (
    <section id="security" className="s-section lp-security" aria-labelledby="security-title">
      <div className="container lp-security-grid">
        <div>
          <span className="s-kicker">Security</span>
          <m.h2 id="security-title" className="s-h2" {...rise()}>
            Your money stays yours.
          </m.h2>
          <ul className="lp-security-list">
            {ROWS.map((row) => (
              <m.li key={row.title} {...rise()}>
                <span className="lp-sec-icon">
                  <Icon name={row.icon} size={20} />
                </span>
                <div>
                  <h3>{row.title}</h3>
                  <p>{row.body}</p>
                </div>
              </m.li>
            ))}
          </ul>
        </div>
        <Keypad />
      </div>
    </section>
  );
}
