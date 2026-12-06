import { useState } from "react";
import { FileCheck2, Landmark, LogOut, ShieldCheck, Smartphone, TrendingUp } from "lucide-react";
import KycQueue from "./KycQueue";
import StuckPayouts from "./StuckPayouts";
import Traction from "./Traction";
import VtpassBalanceCard from "./VtpassBalanceCard";
import VtuOrders from "./VtuOrders";
import type { AdminSession } from "./types";
import "./admin.css";

type Section = "traction" | "kyc" | "vtu" | "payouts";

const SECTIONS: { value: Section; label: string; icon: typeof FileCheck2 }[] = [
  { value: "traction", label: "Traction", icon: TrendingUp },
  { value: "kyc", label: "KYC", icon: FileCheck2 },
  { value: "vtu", label: "VTU orders", icon: Smartphone },
  { value: "payouts", label: "Stuck payouts", icon: Landmark },
];

interface AdminDashboardProps {
  session: AdminSession;
  onSignOut: () => void;
  onAuthError: () => void;
}

export default function AdminDashboard({
  session,
  onSignOut,
  onAuthError,
}: AdminDashboardProps) {
  const { token, admin } = session;
  const [section, setSection] = useState<Section>("traction");

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <span className="admin-badge">
          <ShieldCheck size={16} aria-hidden="true" />
          Balanz Admin
        </span>
        <div className="admin-topbar-right">
          <span className="admin-whoami">{admin.email}</span>
          <button className="text-button" type="button" onClick={onSignOut}>
            <LogOut size={16} aria-hidden="true" />
            Sign out
          </button>
        </div>
      </header>

      <main className="admin-main">
        <div className="admin-overview">
          <nav className="admin-nav" aria-label="Admin sections">
            {SECTIONS.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                type="button"
                className={`admin-nav-item${section === value ? " is-active" : ""}`}
                aria-current={section === value ? "page" : undefined}
                onClick={() => setSection(value)}
              >
                <Icon size={16} aria-hidden="true" />
                {label}
              </button>
            ))}
          </nav>
          <VtpassBalanceCard token={token} onAuthError={onAuthError} />
        </div>

        {section === "traction" ? (
          <Traction token={token} onAuthError={onAuthError} />
        ) : section === "kyc" ? (
          <KycQueue token={token} onAuthError={onAuthError} />
        ) : section === "vtu" ? (
          <VtuOrders token={token} onAuthError={onAuthError} />
        ) : (
          <StuckPayouts token={token} onAuthError={onAuthError} />
        )}
      </main>
    </div>
  );
}
