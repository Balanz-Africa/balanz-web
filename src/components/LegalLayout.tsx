import type { ReactNode } from "react";
import "../site.css";
import { SiteFooter } from "./SiteFooter";

export const SUPPORT_EMAIL = "support@balanzafrica.com.ng";

/**
 * Highlighted placeholder for text the business still has to supply. Every
 * `<ToFill>` must be replaced (and the draft notice removed) before launch.
 */
export function ToFill({ children }: { children: ReactNode }) {
  return <mark className="legal-todo">[TO FILL: {children}]</mark>;
}

/**
 * Highlighted wording that reads as final but still needs a yes from the
 * business or its lawyer. Unwrap it once agreed.
 */
export function ToConfirm({ children }: { children: ReactNode }) {
  return (
    <mark className="legal-todo">
      {children} [to confirm]
    </mark>
  );
}

export interface LegalSection {
  id: string;
  title: string;
  body: ReactNode;
}

interface LegalLayoutProps {
  pill: string;
  title: string;
  lead: ReactNode;
  updated?: ReactNode;
  draft?: boolean;
  sections: LegalSection[];
}

/** Shared shell for /privacy, /terms and /delete-account. */
export function LegalLayout({
  pill,
  title,
  lead,
  updated,
  draft = false,
  sections,
}: LegalLayoutProps) {
  return (
    <main className="lp">
      <section className="lp-subhero s-backdrop">
        <div className="container lp-subhero-inner">
          <span className="s-eyebrow">{pill}</span>
          <h1>{title}</h1>
          <p className="s-lead">{lead}</p>
          {updated ? <p className="s-caption lp-subhero-meta">Last updated: {updated}</p> : null}
        </div>
      </section>

      <section className="s-section legal-body">
        <div className="container legal-grid">
          <nav className="legal-toc" aria-label="On this page">
            <strong>On this page</strong>
            {sections.map((s) => (
              <a key={s.id} href={`#${s.id}`}>
                {s.title}
              </a>
            ))}
          </nav>
          <article className="legal-article">
            {draft ? (
              <p className="legal-draft">
                Draft: this page is not in force yet. Highlighted items are still being
                confirmed, and the wording may change.
              </p>
            ) : null}
            {sections.map((s) => (
              <section key={s.id} id={s.id} className="legal-section">
                <h2>{s.title}</h2>
                {s.body}
              </section>
            ))}
          </article>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
