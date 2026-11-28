import type { ReactNode } from "react";
import "../site.css";
import { Icon, type IconName } from "./site/Icon";

interface AuthLayoutProps {
  onBack?: () => void;
  backLabel?: string;
  children: ReactNode;
}

// Same message order as the landing page (design/prd.md).
const HIGHLIGHTS: { icon: IconName; text: string }[] = [
  { icon: "bank", text: "Link your banks and see one total" },
  { icon: "wallet", text: "A Balanz wallet for data, airtime, transfers and savings" },
  { icon: "lock", text: "Read-only bank links and a PIN on every payment" },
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
            Banks <i /> Wallet <i /> Savings <i /> Bills
          </span>
          <h1>All your money, in one place.</h1>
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
            <Icon name="bank" size={18} />
          </span>
          <span>
            <strong>3 accounts linked</strong>
            <span className="s-caption">Total updated just now</span>
          </span>
          <span className="s-status s-status-success">Synced</span>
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
