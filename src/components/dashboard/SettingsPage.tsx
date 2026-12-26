import { Icon } from "../site/Icon";
import { useDash } from "./DashboardContext";
import { TileHead } from "./ui";

const LEVELS: Record<string, string> = {
  tier_0: "Starter (unverified)",
  email_verified: "Email verified",
  tier_1: "Tier 1",
  tier_2: "Tier 2",
  tier_3: "Tier 3",
};

export function SettingsPage() {
  const { user, balance, onForgotPassword, onVerifyEmail, onVerifyId, onSignOut } = useDash();

  return (
    <div className="ap-grid">
      <section className="ap-tile" aria-label="Profile">
        <TileHead icon="user" title="Profile" />
        <dl className="ap-kv">
          <div>
            <dt>Name</dt>
            <dd>{user.displayName || "—"}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{user.email}</dd>
          </div>
          <div>
            <dt>Verification</dt>
            <dd>{LEVELS[user.verificationLevel ?? ""] ?? (user.isVerified ? "Verified" : "Not verified")}</dd>
          </div>
        </dl>
        {!user.isVerified && (
          <button type="button" className="s-btn s-btn-secondary" onClick={onVerifyEmail}>
            Verify email
          </button>
        )}
        {user.isVerified && !["tier_2", "tier_3"].includes(user.verificationLevel ?? "") && (
          <button type="button" className="s-btn s-btn-secondary" onClick={onVerifyId}>
            {user.verificationLevel === "tier_1" ? "Raise your limits" : "Verify your ID"}
          </button>
        )}
      </section>

      <section className="ap-tile" aria-label="Security">
        <TileHead icon="lock" title="Security" />
        <dl className="ap-kv">
          <div>
            <dt>Password</dt>
            <dd>
              <button type="button" className="ap-link" onClick={onForgotPassword}>
                Send reset link
              </button>
            </dd>
          </div>
          <div>
            <dt>Transaction PIN</dt>
            <dd>{balance ? (balance.isPinSet ? "Set" : "Not set") : "—"}</dd>
          </div>
        </dl>
        <p className="s-caption">
          Set or change your transaction PIN in the Balanz app (Profile → Transaction PIN).
          Every payment on the web asks for it.
        </p>
      </section>

      <section className="ap-tile" aria-label="Delete account">
        <TileHead icon="trash" title="Delete your account" />
        <p className="s-caption">
          You can delete your account in the Balanz app (Profile → Personal information → Delete account)
          once your wallet and savings are at ₦0.
        </p>
        <a className="s-btn s-btn-secondary" href="/delete-account">
          How account deletion works
        </a>
      </section>

      <section className="ap-tile" aria-label="Sign out">
        <TileHead icon="logOut" title="Sign out" body="Signs you out of Balanz on this browser." />
        <button type="button" className="s-btn s-btn-secondary" onClick={onSignOut}>
          <Icon name="logOut" size={18} />
          Sign out
        </button>
      </section>
    </div>
  );
}
