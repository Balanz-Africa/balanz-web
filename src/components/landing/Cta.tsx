import { m } from "framer-motion";
import { BtnArrow } from "../site/Icon";
import { useRise } from "../site/motion";

// Copy: design/copy/cta.md. Same backdrop as the hero.
export function Cta({ onDownload }: { onDownload: () => void }) {
  const rise = useRise();
  return (
    <section className="lp-cta s-backdrop" aria-labelledby="cta-title">
      <m.div className="container" {...rise()}>
        <h2 id="cta-title">All your money, in your pocket.</h2>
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
      </m.div>
    </section>
  );
}
