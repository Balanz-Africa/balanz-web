import { useEffect, useState, type ReactNode } from "react";
import { Bell, Coins, FileCheck2, Landmark, LogOut, Smartphone, TrendingUp, UserSearch } from "lucide-react";
import Customers from "./Customers";
import Earnings from "./Earnings";
import KycQueue from "./KycQueue";
import Notifications from "./Notifications";
import StuckPayouts from "./StuckPayouts";
import Traction from "./Traction";
import BalanceCards from "./BalanceCards";
import VtuOrders from "./VtuOrders";
import type { AdminSession } from "./types";
import "../site.css";
import "./admin.css";

type Section = "traction" | "earnings" | "kyc" | "vtu" | "payouts" | "customers" | "notify";

const SECTIONS: { value: Section; label: string; short: string; icon: typeof FileCheck2 }[] = [
  { value: "traction", label: "Traction", short: "Traction", icon: TrendingUp },
  { value: "earnings", label: "Earnings", short: "Earnings", icon: Coins },
  { value: "kyc", label: "KYC", short: "KYC", icon: FileCheck2 },
  { value: "vtu", label: "VTU orders", short: "Orders", icon: Smartphone },
  { value: "payouts", label: "Stuck payouts", short: "Payouts", icon: Landmark },
  { value: "customers", label: "Customers", short: "People", icon: UserSearch },
  { value: "notify", label: "Notifications", short: "Notify", icon: Bell },
];

/** Same breakpoint as the dashboard shell (sidebar below 960px becomes tabs). */
const PHONE_QUERY = "(max-width: 959px)";

function useIsPhone() {
  const [isPhone, setIsPhone] = useState(() => window.matchMedia(PHONE_QUERY).matches);
  useEffect(() => {
    const media = window.matchMedia(PHONE_QUERY);
    const update = () => setIsPhone(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return isPhone;
}

interface AdminDashboardProps {
  session: AdminSession;
  onSignOut: () => void;
  onAuthError: () => void;
}

/**
 * The admin console, in the same frame as the customer dashboard: sidebar on
 * desktop, top bar + bottom tab bar on phones. Each section renders its own
 * kicker, title and controls inside the page.
 */
export default function AdminDashboard({
  session,
  onSignOut,
  onAuthError,
}: AdminDashboardProps) {
  const { token, admin } = session;
  const [section, setSection] = useState<Section>("traction");
  const isPhone = useIsPhone();

  // Rendered once (they fetch): in the sidebar on desktop, atop the page on phones.
  const balance = <BalanceCards token={token} onAuthError={onAuthError} />;

  const navButton = (value: Section, className: string, content: ReactNode) => (
    <button
      key={value}
      type="button"
      className={`${className}${section === value ? " is-active" : ""}`}
      aria-current={section === value ? "page" : undefined}
      onClick={() => {
        setSection(value);
        window.scrollTo({ top: 0 });
      }}
    >
      {content}
    </button>
  );

  return (
    <div className="ap ap-shell admin-app">
      <aside className="ap-side" aria-label="Admin">
        <span className="ap-brand">
          <img src="/icon.png" alt="" />
          Balanz
          <span className="admin-tag">Admin</span>
        </span>
        <nav className="ap-side-nav" aria-label="Admin sections">
          {SECTIONS.map(({ value, label, icon: Icon }) =>
            navButton(
              value,
              "ap-side-link",
              <>
                <Icon size={19} aria-hidden="true" />
                {label}
              </>,
            ),
          )}
        </nav>
        <div className="ap-side-foot">
          {!isPhone && balance}
          <button type="button" className="ap-side-link" onClick={onSignOut}>
            <LogOut size={19} aria-hidden="true" />
            Sign out
          </button>
          <span className="s-caption ap-side-user">{admin.email}</span>
        </div>
      </aside>

      <header className="ap-topbar">
        <span className="ap-brand">
          <img src="/icon.png" alt="" />
          Balanz
          <span className="admin-tag">Admin</span>
        </span>
        <button type="button" className="ap-topbar-btn" onClick={onSignOut} aria-label="Sign out">
          <LogOut size={20} aria-hidden="true" />
        </button>
      </header>

      <main className="ap-main">
        <div className="ap-page">
          {isPhone && <div className="admin-phone-balance">{balance}</div>}
          {section === "traction" ? (
            <Traction token={token} onAuthError={onAuthError} />
          ) : section === "earnings" ? (
            <Earnings token={token} onAuthError={onAuthError} />
          ) : section === "kyc" ? (
            <KycQueue token={token} onAuthError={onAuthError} />
          ) : section === "vtu" ? (
            <VtuOrders token={token} onAuthError={onAuthError} />
          ) : section === "customers" ? (
            <Customers token={token} onAuthError={onAuthError} />
          ) : section === "notify" ? (
            <Notifications token={token} onAuthError={onAuthError} />
          ) : (
            <StuckPayouts token={token} onAuthError={onAuthError} />
          )}
        </div>
      </main>

      <nav className="ap-tabbar" aria-label="Admin sections">
        {SECTIONS.map(({ value, short, icon: Icon }) =>
          navButton(
            value,
            "ap-tab",
            <>
              <Icon size={20} aria-hidden="true" />
              <span>{short}</span>
            </>,
          ),
        )}
      </nav>
    </div>
  );
}
