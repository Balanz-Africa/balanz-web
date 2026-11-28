import type { ReactNode } from "react";
import { pathForDashboard, type DashSection } from "../../lib/routing";
import { Icon, type IconName } from "../site/Icon";
import { useDash } from "./DashboardContext";

export function TileHead({ icon, title, body }: { icon: IconName; title: string; body?: ReactNode }) {
  return (
    <div className="ap-tile-head">
      <span className="ap-icon-well">
        <Icon name={icon} size={18} />
      </span>
      <div>
        <h3>{title}</h3>
        {body && <p className="s-caption">{body}</p>}
      </div>
    </div>
  );
}

/** Pill tabs that are real links (/dashboard/<section>/<sub>), so URLs and back work. */
export function SubTabs({
  section,
  active,
  tabs,
  label,
}: {
  section: DashSection;
  active: string;
  tabs: { id: string; label: string }[];
  label: string;
}) {
  const { goTo } = useDash();
  return (
    <nav className="s-tabs ap-subtabs" aria-label={label}>
      {tabs.map((tab, i) => {
        const sub = i === 0 ? undefined : tab.id; // first tab lives at the section root
        const on = active === tab.id;
        return (
          <a
            key={tab.id}
            href={pathForDashboard(section, sub)}
            className={on ? "on" : undefined}
            aria-current={on ? "page" : undefined}
            onClick={(event) => {
              event.preventDefault();
              goTo(section, sub);
            }}
          >
            {tab.label}
          </a>
        );
      })}
    </nav>
  );
}

/** In-page link to another dashboard section (keeps SPA navigation). */
export function DashLink({
  section,
  sub,
  className,
  children,
}: {
  section: DashSection;
  sub?: string;
  className?: string;
  children: ReactNode;
}) {
  const { goTo } = useDash();
  return (
    <a
      href={pathForDashboard(section, sub)}
      className={className}
      onClick={(event) => {
        event.preventDefault();
        goTo(section, sub);
      }}
    >
      {children}
    </a>
  );
}

export function ErrorAlert({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="s-alert ap-alert-error" role="alert">
      <Icon name="alert" size={18} />
      <span className="ap-alert-body">
        {message}
        {onRetry && (
          <button type="button" className="ap-link" onClick={onRetry}>
            Try again
          </button>
        )}
      </span>
    </div>
  );
}

export function Skeletons({ count = 3 }: { count?: number }) {
  return (
    <ul className="ap-account-list" aria-busy>
      {Array.from({ length: count }).map((_, i) => (
        <li key={i} className="ap-plan-skeleton" aria-hidden />
      ))}
    </ul>
  );
}
