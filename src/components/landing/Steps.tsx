import { m } from "framer-motion";
import { useRise } from "../site/motion";

// Copy: design/copy/how-it-works.md
const STEPS = [
  { title: "Create your account", body: "Sign up and confirm your email." },
  {
    title: "Link your banks",
    body: "Connect your Nigerian bank accounts through a secure screen.",
  },
  {
    title: "See it all, then act",
    body: "One total for all your money. Pay for data and airtime, send, save or withdraw from your Balanz wallet.",
  },
];

export function Steps() {
  const rise = useRise();
  return (
    <section id="how-it-works" className="s-section" aria-labelledby="steps-title">
      <div className="container">
        <div className="lp-section-head">
          <m.div {...rise()}>
            <span className="s-kicker">How it works</span>
            <h2 id="steps-title" className="s-h2">
              Up and running in three steps.
            </h2>
          </m.div>
        </div>
        <ol className="lp-steps">
          {STEPS.map((step, i) => (
            <m.li key={step.title} {...rise(i + 1)}>
              <span className="lp-step-num" aria-hidden>
                0{i + 1}
              </span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </m.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
