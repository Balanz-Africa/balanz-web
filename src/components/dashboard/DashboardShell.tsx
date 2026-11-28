import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { pathForDashboard, type DashSection } from "../../lib/routing";
import type { Notice } from "../../types/balanz";
import { Icon, type IconName } from "../site/Icon";
import { useDash } from "./DashboardContext";

const NAV: { section: DashSection; label: string; icon: IconName }[] = [
  { section: "home", label: "Home", icon: "home" },
  { section: "accounts", label: "Accounts", icon: "bank" },
  { section: "pay", label: "Pay", icon: "bolt" },
  { section: "wallet", label: "Wallet", icon: "wallet" },
  { section: "savings", label: "Savings", icon: "goal" },
];

const NOTICE_STYLE: Record<Notice["tone"], { className: string; icon: IconName }> = {
  success: { className: "s-alert ap-alert-success", icon: "check" },
  error: { className: "s-alert ap-alert-error", icon: "alert" },
  info: { className: "s-alert", icon: "info" },
};

interface ShellProps {
  section: DashSection;
  notice: Notice | null;
  title: string;
  kicker?: string;
  children: ReactNode;
}

/**
 * Dashboard frame: sidebar on desktop, top bar + bottom tab bar on phones,
 * page title and the page-level notice. Pages render inside.
 */
export function DashboardShell({ section, notice, title, kicker, children }: ShellProps) {
  const { goTo, onSignOut, user } = useDash();
  const noticeRef = useRef<HTMLDivElement>(null);

  // Notices often follow an action far down the page; bring them into view.
  useEffect(() => {
    if (notice) noticeRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [notice]);

  const link = (target: DashSection, className: string, content: ReactNode) => (
    <a
      key={target}
      href={pathForDashboard(target)}
      className={`${className}${section === target ? " is-active" : ""}`}
      aria-current={section === target ? "page" : undefined}
      onClick={(event) => {
        event.preventDefault();
        goTo(target);
      }}
    >
      {content}
    </a>
  );

  const noticeStyle = notice ? NOTICE_STYLE[notice.tone] : null;

  return (
    <div className="ap ap-shell">
      <aside className="ap-side" aria-label="Dashboard">
        <a className="ap-brand" href="/" aria-label="Balanz home">
          <img src="/icon.png" alt="" />
          Balanz
        </a>
        <nav className="ap-side-nav" aria-label="Sections">
          {NAV.map((item) =>
            link(
              item.section,
              "ap-side-link",
              <>
                <Icon name={item.icon} size={19} />
                {item.label}
              </>,
            ),
          )}
        </nav>
        <div className="ap-side-foot">
          {link(
            "settings",
            "ap-side-link",
            <>
              <Icon name="settings" size={19} />
              Settings
            </>,
          )}
          <button type="button" className="ap-side-link" onClick={onSignOut}>
            <Icon name="logOut" size={19} />
            Sign out
          </button>
          <span className="s-caption ap-side-user">{user.email}</span>
        </div>
      </aside>

      <header className="ap-topbar">
        <a className="ap-brand" href="/" aria-label="Balanz home">
          <img src="/icon.png" alt="" />
          Balanz
        </a>
        {link("settings", "ap-topbar-btn", <Icon name="settings" size={20} label="Settings" />)}
      </header>

      <main className="ap-main">
        <div className="ap-page">
          <div className="ap-page-head">
            {kicker && <span className="s-kicker">{kicker}</span>}
            <h1>{title}</h1>
          </div>
          {notice && noticeStyle && (
            <div
              ref={noticeRef}
              className={`${noticeStyle.className} ap-notice`}
              role={notice.tone === "error" ? "alert" : "status"}
            >
              <Icon name={noticeStyle.icon} size={18} />
              <span>{notice.text}</span>
            </div>
          )}
          {children}
        </div>
      </main>

      <nav className="ap-tabbar" aria-label="Sections">
        {NAV.map((item) =>
          link(
            item.section,
            "ap-tab",
            <>
              <Icon name={item.icon} size={20} />
              <span>{item.label}</span>
            </>,
          ),
        )}
      </nav>
    </div>
  );
}
