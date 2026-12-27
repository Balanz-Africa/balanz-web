import { useMemo } from "react";
import "../site.css";
import { makeSecretTap } from "../adminGate";

// Root-relative so they also work from the legal and download pages.
const PRODUCT_LINKS = [
  { label: "Features", href: "/#features" },
  { label: "Security", href: "/#security" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Fees", href: "/#fees" },
  { label: "FAQ", href: "/#faq" },
  { label: "Contact us", href: "/contact" },
  { label: "Download", href: "/download" },
];

const LEGAL_LINKS = [
  { label: "Privacy policy", href: "/privacy" },
  { label: "Terms of service", href: "/terms" },
  { label: "Delete your account", href: "/delete-account" },
];

export function SiteFooter() {
  const secretTap = useMemo(() => makeSecretTap(), []);
  return (
    <footer className="sf">
      <div className="container sf-grid">
        <div>
          <a className="sf-brand" href="/">
            <img src="/icon.png" alt="" />
            Balanz
          </a>
          <p className="sf-tag">Balance today. Build tomorrow.</p>
        </div>
        <nav className="sf-col" aria-labelledby="sf-product">
          <h2 id="sf-product">Product</h2>
          <ul>
            {PRODUCT_LINKS.map((link) => (
              <li key={link.href}>
                <a className="s-link" href={link.href}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <nav className="sf-col" aria-labelledby="sf-legal">
          <h2 id="sf-legal">Legal</h2>
          <ul>
            {LEGAL_LINKS.map((link) => (
              <li key={link.href}>
                <a className="s-link" href={link.href}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="container sf-bottom">
        <span className="sf-mark" onClick={secretTap}>
          ©
        </span>{" "}
        {new Date().getFullYear()} Balanz. All rights reserved.
      </div>
    </footer>
  );
}
