import type { MouseEvent } from "react";
import "../site.css";
import { BtnArrow, Icon } from "./site/Icon";

interface SiteHeaderProps {
  menuOpen: boolean;
  onMenuToggle: () => void;
  onNavigateHome: () => void;
  onStart: () => void;
  onDownload?: () => void;
}

// Root-relative so they also work from /privacy, /terms, /delete-account.
const LINKS = [
  { label: "Features", href: "/#features" },
  { label: "Security", href: "/#security" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Fees", href: "/#fees" },
  { label: "FAQ", href: "/#faq" },
  { label: "Contact", href: "/contact" },
];

export function SiteHeader({
  menuOpen,
  onMenuToggle,
  onNavigateHome,
  onStart,
  onDownload,
}: SiteHeaderProps) {
  const closeMenu = () => {
    if (menuOpen) onMenuToggle();
  };

  const download = (event: MouseEvent) => {
    if (!onDownload) return; // fall back to the plain /download link
    event.preventDefault();
    closeMenu();
    onDownload();
  };

  return (
    <header className="sh">
      <div className="sh-bar">
        <button className="sh-brand" onClick={onNavigateHome} aria-label="Balanz home">
          <img src="/icon.png" alt="" />
          Balanz
        </button>

        <nav className="sh-nav" aria-label="Main navigation">
          {LINKS.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>

        <div className="sh-actions">
          <button className="s-btn s-btn-ghost" onClick={onStart}>
            Sign in
          </button>
          <a className="s-btn s-btn-primary s-btn-sm" href="/download" onClick={download}>
            Get the app
            <BtnArrow />
          </a>
          <button
            className="sh-menu"
            onClick={onMenuToggle}
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            aria-controls="site-menu"
          >
            <Icon name={menuOpen ? "close" : "menu"} size={22} />
          </button>
        </div>
      </div>

      <nav
        id="site-menu"
        className={menuOpen ? "sh-panel open" : "sh-panel"}
        aria-label="Mobile navigation"
      >
        {LINKS.map((link) => (
          <a key={link.href} href={link.href} onClick={closeMenu}>
            {link.label}
          </a>
        ))}
        <a href="/download" onClick={download}>
          Get the app
        </a>
        <button
          className="sh-panel-link"
          onClick={() => {
            closeMenu();
            onStart();
          }}
        >
          Sign in on the web
        </button>
      </nav>
    </header>
  );
}
