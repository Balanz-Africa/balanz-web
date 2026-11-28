import { BtnArrow } from "../site/Icon";

// Copy: design/copy/cta.md. Same backdrop as the hero.
export function Cta({ onDownload }: { onDownload: () => void }) {
  return (
    <section className="lp-cta s-backdrop" aria-labelledby="cta-title">
      <div className="container">
        <h2 id="cta-title">Your wallet, data and savings, in your pocket.</h2>
        <p className="s-lead" style={{ marginInline: "auto" }}>
          Free to download for Android and iPhone.
        </p>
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
      </div>
    </section>
  );
}
