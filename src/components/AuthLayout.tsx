import type { ReactNode } from "react";
import "../site.css";
import { Icon, type IconName } from "./site/Icon";

interface AuthLayoutProps {
  onBack?: () => void;
  backLabel?: string;
  children: ReactNode;
}

// Only what the product does today (see design/copy/hero.md).
const HIGHLIGHTS: { icon: IconName; text: string }[] = [
  { icon: "signal", text: "Data and airtime for MTN, Airtel, Glo and 9mobile" },
  { icon: "lock", text: "Your transaction PIN on every payment" },
  { icon: "bank", text: "Withdraw to your bank whenever you need it" },
];

function BrandMark() {
  return (
    <span className="ap-brand">
      <img src="/icon.png" alt="" />
      Balanz
    </span>
  );
}

/**
 * Shell for sign-in, sign-up, email verification and password reset. Left: a
 * quiet story panel on the landing page's grid backdrop. Right: the form.
 * Collapses to the form alone (with the brand on top) below 880px.
 */
export function AuthLayout({
  onBack,
  backLabel = "Back to Balanz",
  children,
}: AuthLayoutProps) {
  return (
    <main className="ap ap-auth">
      <aside className="ap-story s-backdrop">
        <a href="/" aria-label="Balanz home">
          <BrandMark />
        </a>
        <div className="ap-story-body">
          <span className="s-eyebrow">
            Wallet <i /> Data <i /> Airtime <i /> Savings
          </span>
          <h1>Your wallet, data and savings in one place.</h1>
          <ul className="ap-story-list">
            {HIGHLIGHTS.map((item) => (
              <li key={item.text}>
                <span className="ap-icon-well">
                  <Icon name={item.icon} size={18} />
                </span>
                {item.text}
              </li>
            ))}
          </ul>
        </div>
        <div className="ap-receipt" aria-hidden>
          <span className="ap-icon-well">
            <Icon name="signal" size={18} />
          </span>
          <span>
            <strong>1GB data sent</strong>
            <span className="s-caption">Airtel · 0901 *** 2210</span>
          </span>
          <span className="s-status s-status-success">Successful</span>
        </div>
      </aside>

      <div className="ap-form-side">
        <div className="ap-form-top">
          <a href="/" aria-label="Balanz home">
            <BrandMark />
          </a>
          {onBack ? (
            <button
              type="button"
              className="ap-back"
              onClick={onBack}
              aria-label={backLabel}
              title={backLabel}
            >
              <Icon name="arrowLeft" size={20} />
            </button>
          ) : null}
        </div>
        <div className="ap-form-wrap">{children}</div>
      </div>
    </main>
  );
}

/** Success or error line under a form, in the site's alert style. */
export function FormAlert({
  tone,
  children,
}: {
  tone: "success" | "error";
  children: ReactNode;
}) {
  return (
    <div
      className={`s-alert ${tone === "error" ? "ap-alert-error" : "ap-alert-success"}`}
      role={tone === "error" ? "alert" : "status"}
    >
      <Icon name={tone === "error" ? "alert" : "check"} size={18} />
      <span>{children}</span>
    </div>
  );
}
