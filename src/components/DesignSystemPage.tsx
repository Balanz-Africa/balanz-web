import { useState, type ReactNode } from "react";
import "../site.css";
import { BtnArrow, Icon, ICON_NAMES } from "./site/Icon";

// Live reference for design/design.md. Change tokens and components here (and
// in src/site.css) first; the landing page reads from the same classes.

const COLOURS = [
  { token: "--background", hex: "#FFFFFF", job: "Page" },
  { token: "--muted", hex: "#F6FAFD", job: "Alt sections, wells" },
  { token: "--border", hex: "#E2E8F0", job: "Dividers, outlines" },
  { token: "--foreground", hex: "#0F172A", job: "Headings, primary text" },
  { token: "--body", hex: "#334155", job: "Paragraphs" },
  { token: "--muted-foreground", hex: "#64748B", job: "Captions" },
  { token: "--subtle", hex: "#94A3B8", job: "Decorative only" },
  { token: "--brand", hex: "#0EA5E9", job: "Fills, accents. Never text" },
  { token: "--brand-strong", hex: "#0369A1", job: "Primary button, links, focus" },
  { token: "--brand-soft", hex: "#E0F2FE", job: "Tints, icon wells, grid" },
  { token: "--brand-glow", hex: "#BAE6FD", job: "The one glow" },
  { token: "--inverse-bg", hex: "#0F172A", job: "Security section" },
];

const STATUS = [
  { token: "--status-success", hex: "#15803D / #DCFCE7", cls: "s-status-success", label: "Successful" },
  { token: "--status-pending", hex: "#B45309 / #FEF3C7", cls: "s-status-pending", label: "Processing" },
  { token: "--status-failed", hex: "#B91C1C / #FEE2E2", cls: "s-status-failed", label: "Failed" },
];

const TYPE = [
  { name: "Display", spec: "clamp(40–68px) / 400", cls: "ds-type-display", sample: "All your money, in one app." },
  { name: "Heading 2", spec: "clamp(30–44px) / 400", cls: "ds-type-h2", sample: "Everything you own, one screen." },
  { name: "Heading 3", spec: "20px / 500", cls: "ds-type-h3", sample: "All your accounts" },
  { name: "Lead", spec: "18px / 400", cls: "ds-type-lead", sample: "Link your banks and see one total." },
  { name: "Body", spec: "16px / 400", cls: "ds-type-body", sample: "Withdraw your balance to a Nigerian bank account." },
  { name: "Caption", spec: "13px / 400", cls: "ds-type-caption", sample: "Too many wrong attempts lock your PIN for 30 minutes." },
];

const SPACING = [4, 8, 12, 16, 24, 32, 48, 64, 96];
const RADII = [
  { token: "--r-lg", value: "20px" },
  { token: "--r-xl", value: "28px" },
  { token: "--r-pill", value: "999px" },
];

const MOTION = [
  { token: "--dur-fast", value: "150ms", use: "Button arrow slide, colour changes" },
  { token: "--dur-base", value: "240ms", use: "FAQ chevron, link underline" },
  { token: "--dur-slow", value: "700ms", use: "Hero phone rise" },
  { token: "--ease-out", value: "cubic-bezier(0.22, 1, 0.36, 1)", use: "Everything" },
];

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section className="ds-section" aria-labelledby={id}>
      <h2 id={id} className="ds-section-title">
        {title}
      </h2>
      {children}
    </section>
  );
}

export function DesignSystemPage({ onNavigateHome }: { onNavigateHome: () => void }) {
  const [tab, setTab] = useState("Data");
  const [biometrics, setBiometrics] = useState(true);
  const [toast, setToast] = useState(false);

  return (
    <div className="ds">
      <header className="ds-top">
        <div className="container ds-top-inner">
          <button className="sh-brand" onClick={onNavigateHome} aria-label="Balanz home">
            <img src="/icon.png" alt="" />
            Balanz <span className="s-caption">design system</span>
          </button>
          <a className="s-btn s-btn-ghost" href="/">
            Back to site
          </a>
        </div>
      </header>

      <main className="container ds-main">
        <p className="s-lead ds-intro">
          These are the tokens and components the Balanz site is built from. Changes happen
          here first, then flow to every page.
        </p>

        <Section id="ds-colour" title="Colour">
          <div className="ds-swatches">
            {COLOURS.map((c) => (
              <div className="ds-swatch" key={c.token}>
                <span className="ds-chip" style={{ background: `var(${c.token})` }} />
                <strong>{c.token}</strong>
                <span className="s-caption">{c.hex}</span>
                <span className="s-caption">{c.job}</span>
              </div>
            ))}
          </div>
          <div className="ds-row" style={{ marginTop: 24 }}>
            {STATUS.map((s) => (
              <div className="ds-status-spec" key={s.token}>
                <span className={`s-status ${s.cls}`}>{s.label}</span>
                <span className="s-caption">
                  {s.token} · {s.hex}
                </span>
              </div>
            ))}
          </div>
          <p className="s-caption" style={{ marginTop: 16 }}>
            Contrast checked: body 10.4:1, captions 4.8:1 (4.5:1 on --muted), white on
            --brand-strong 5.9:1, status chips ≥ 4.5:1. White on --brand is 2.8:1, so text
            never sits on --brand.
          </p>
        </Section>

        <Section id="ds-type" title="Type · Plus Jakarta Sans, 400 and 500 only">
          <div className="ds-type">
            {TYPE.map((t) => (
              <div className="ds-type-row" key={t.name}>
                <span className="s-caption">
                  {t.name}
                  <br />
                  {t.spec}
                </span>
                <span className={t.cls}>{t.sample}</span>
              </div>
            ))}
          </div>
        </Section>

        <Section id="ds-space" title="Spacing and radius">
          <div className="ds-space">
            {SPACING.map((s, i) => (
              <div className="ds-space-row" key={s}>
                <span className="s-caption">--sp-{i + 1}</span>
                <span className="ds-space-bar" style={{ width: s }} />
                <span className="s-caption">{s}px</span>
              </div>
            ))}
          </div>
          <div className="ds-row" style={{ marginTop: 32 }}>
            {RADII.map((r) => (
              <div className="ds-radius" key={r.token}>
                <span style={{ borderRadius: `var(${r.token})` }} />
                <span className="s-caption">
                  {r.token} · {r.value}
                </span>
              </div>
            ))}
          </div>
        </Section>

        <Section id="ds-buttons" title="Buttons">
          <div className="ds-row">
            <button className="s-btn s-btn-primary">
              Get the app
              <BtnArrow />
            </button>
            <button className="s-btn s-btn-secondary">Use it on the web</button>
            <button className="s-btn s-btn-ghost">Sign in</button>
            <button className="s-btn s-btn-primary s-btn-sm">
              Small
              <BtnArrow />
            </button>
            <button className="s-btn s-btn-primary" disabled>
              Disabled
              <BtnArrow />
            </button>
          </div>
          <p className="s-caption" style={{ marginTop: 12 }}>
            Hover: arrow slides 4px right (150ms ease-out), fill darkens to --foreground. No
            hover shadows. Tab to see the focus ring.
          </p>
        </Section>

        <Section id="ds-fields" title="Fields and controls">
          <div className="ds-fields">
            <label className="s-field">
              <span>Phone number</span>
              <input placeholder="0803 000 0000" inputMode="tel" />
            </label>
            <label className="s-field is-error">
              <span>Amount</span>
              <input defaultValue="₦20" aria-invalid="true" aria-describedby="ds-amount-err" />
              <small id="ds-amount-err">Airtime starts at ₦50.</small>
            </label>
          </div>
          <div className="ds-row" style={{ marginTop: 24 }}>
            <div className="s-tabs" role="tablist" aria-label="Purchase type">
              {["Data", "Airtime"].map((t) => (
                <button
                  key={t}
                  role="tab"
                  aria-selected={tab === t}
                  className={tab === t ? "on" : undefined}
                  onClick={() => setTab(t)}
                >
                  {t}
                </button>
              ))}
            </div>
            <button
              className="s-switch"
              role="switch"
              aria-checked={biometrics}
              onClick={() => setBiometrics((v) => !v)}
            >
              <span className="s-switch-track">
                <span className="s-switch-thumb" />
              </span>
              Fingerprint or face unlock
            </button>
            <span className="s-eyebrow">
              <i /> Eyebrow chip
            </span>
          </div>
        </Section>

        <Section id="ds-icons" title="Icons · local SVG, 1.75 stroke, round caps">
          <div className="ds-icons">
            {ICON_NAMES.map((name) => (
              <div className="ds-icon" key={name}>
                <Icon name={name} size={24} />
                <span className="s-caption">{name}</span>
              </div>
            ))}
          </div>
        </Section>

        <Section id="ds-feedback" title="Feedback">
          <div className="s-alert" role="note">
            <Icon name="info" size={20} />
            <p>
              <strong>Your bank payout is processing.</strong> It shows in History as
              Processing until it lands in your account.
            </p>
          </div>
          <div className="ds-row" style={{ marginTop: 16 }}>
            <button className="s-btn s-btn-secondary" onClick={() => setToast(true)}>
              Show toast
            </button>
          </div>
          <div className={toast ? "s-toast show" : "s-toast"} role="status" aria-live="polite">
            {toast && (
              <>
                <span className="s-toast-icon">
                  <Icon name="check" size={16} strokeWidth={2.25} />
                </span>
                Data sent to 0803 *** 4512
                <button onClick={() => setToast(false)} aria-label="Dismiss">
                  <Icon name="close" size={16} />
                </button>
              </>
            )}
          </div>
        </Section>

        <Section id="ds-motion" title="Motion">
          <ul className="ds-motion">
            {MOTION.map((m) => (
              <li key={m.token}>
                <strong>{m.token}</strong>
                <span>{m.value}</span>
                <span className="s-caption">{m.use}</span>
              </li>
            ))}
          </ul>
          <p className="s-caption" style={{ marginTop: 12 }}>
            All animation is off under prefers-reduced-motion.
          </p>
        </Section>

        <Section id="ds-backdrop" title="Backdrop · hero and CTA">
          <div className="s-backdrop ds-backdrop">
            <p className="ds-type-h2">Grid in --brand-soft, glow in --brand-glow.</p>
          </div>
        </Section>
      </main>
    </div>
  );
}
