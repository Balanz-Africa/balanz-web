import { BtnArrow, Icon } from "../site/Icon";
import { PhoneMock } from "./PhoneMock";

interface HeroProps {
  onStart: () => void;
  onDownload: () => void;
}

// Copy: design/copy/hero.md
export function Hero({ onStart, onDownload }: HeroProps) {
  return (
    <section className="lp-hero s-backdrop" aria-labelledby="hero-title">
      <div className="container lp-hero-copy">
        <span className="s-eyebrow">
          Wallet <i /> Data <i /> Airtime <i /> Savings
        </span>
        <h1 id="hero-title">
          Data, airtime and savings,{" "}
          <br />
          <span>sorted from one wallet.</span>
        </h1>
        <p className="s-lead">
          Fund your Balanz wallet, top up any MTN, Airtel, Glo or 9mobile number, put
          money aside for your goals, and withdraw to your bank when you need it.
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
      </div>

      <div className="lp-hero-stage">
        <div className="lp-float lp-float-a" aria-hidden>
          <span className="lp-float-icon">
            <Icon name="signal" size={18} />
          </span>
          <span>
            <strong>1GB data sent</strong>
            <span className="s-caption">Airtel · 0901 *** 2210</span>
          </span>
          <span className="s-status s-status-success">Successful</span>
        </div>
        <PhoneMock />
        <div className="lp-float lp-float-b" aria-hidden>
          <span className="lp-float-icon">
            <Icon name="goal" size={18} />
          </span>
          <span>
            <strong>New laptop</strong>
            <span className="s-caption">₦96,000 of ₦240,000 saved</span>
          </span>
        </div>
      </div>
    </section>
  );
}
