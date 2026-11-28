import { Icon, type IconName } from "../site/Icon";

// Copy: design/copy/security.md. Only protections the app actually has
// (see balanzz + balanz-backend): PIN on payments, 30-minute lockout,
// biometric unlock, email verification before moving money.
const ROWS: { icon: IconName; title: string; body: string }[] = [
  {
    icon: "lock",
    title: "PIN on every payment",
    body: "Transfers, top-ups and withdrawals all need your 4-digit transaction PIN.",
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
  return (
    <div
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
    </div>
  );
}

export function Security() {
  return (
    <section id="security" className="s-section lp-security" aria-labelledby="security-title">
      <div className="container lp-security-grid">
        <div>
          <span className="s-kicker">Security</span>
          <h2 id="security-title" className="s-h2">
            Your PIN stands between your wallet and everyone else.
          </h2>
          <ul className="lp-security-list">
            {ROWS.map((row) => (
              <li key={row.title}>
                <span className="lp-sec-icon">
                  <Icon name={row.icon} size={20} />
                </span>
                <div>
                  <h3>{row.title}</h3>
                  <p>{row.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <Keypad />
      </div>
    </section>
  );
}
