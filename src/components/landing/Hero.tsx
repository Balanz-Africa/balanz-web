import { useState } from "react";
import { BtnArrow, Icon } from "../site/Icon";
import { Phone3D } from "./Phone3D";
import { PhoneMock } from "./PhoneMock";
import { naira } from "./sampleData";

interface HeroProps {
  onStart: () => void;
  onDownload: () => void;
}

// Copy: design/copy/hero.md
export function Hero({ onStart, onDownload }: HeroProps) {
  const [demo, setDemo] = useState({ banks: 3, saved: 96_000 });

  return (
    <section className="lp-hero s-backdrop" aria-labelledby="hero-title">
      <div className="container lp-hero-copy">
        <span className="s-eyebrow">
          Banks <i /> Wallet <i /> Savings <i /> Bills
        </span>
        <h1 id="hero-title">
          All your money,{" "}
          <br />
          <span>in one app.</span>
        </h1>
        <p className="s-lead">
          Link your Nigerian bank accounts to see every balance and transaction in one
          place. Then use your Balanz wallet to pay for data and airtime, save toward
          goals, and withdraw to your bank.
        </p>
        <div className="lp-hero-actions">
          <a
            className="s-btn s-btn-primary"
            href="/download"
            onClick={(event) => {
              event.preventDefault();
              onDownload();
            }}
          >
            Get the app
            <BtnArrow />
          </a>
          <button className="s-btn s-btn-secondary" onClick={onStart}>
            Use it on the web
          </button>
        </div>
        <p className="s-caption lp-demo-hint">
          Or try the phone below: tap around, or drag to spin it. It's a demo with sample money.
        </p>
      </div>

      <div className="lp-hero-stage">
        <div className="lp-float lp-float-a" aria-hidden>
          <span className="lp-float-icon">
            <Icon name="bank" size={18} />
          </span>
          <span>
            <strong>{demo.banks} banks linked</strong>
            <span className="s-caption">Total updated just now</span>
          </span>
          <span className="s-status s-status-success">Synced</span>
        </div>
        <Phone3D>
          <PhoneMock onChange={setDemo} />
        </Phone3D>
        <div className="lp-float lp-float-b" aria-hidden>
          <span className="lp-float-icon">
            <Icon name="goal" size={18} />
          </span>
          <span>
            <strong>New laptop</strong>
            <span className="s-caption">{naira(demo.saved)} of ₦240,000 saved</span>
          </span>
        </div>
      </div>
    </section>
  );
}
