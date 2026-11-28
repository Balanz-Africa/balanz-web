// Copy: design/copy/how-it-works.md
const STEPS = [
  { title: "Create your account", body: "Sign up and confirm your email." },
  {
    title: "Link your banks",
    body: "Connect your Nigerian bank accounts securely through Mono.",
  },
  {
    title: "See it all, then act",
    body: "One total for all your money. Pay for data and airtime, send, save or withdraw from your Balanz wallet.",
  },
];

export function Steps() {
  return (
    <section id="how-it-works" className="s-section" aria-labelledby="steps-title">
      <div className="container">
        <div className="lp-section-head">
          <div>
            <span className="s-kicker">How it works</span>
            <h2 id="steps-title" className="s-h2">
              Up and running in three steps.
            </h2>
          </div>
        </div>
        <ol className="lp-steps">
          {STEPS.map((step, i) => (
            <li key={step.title}>
              <span className="lp-step-num" aria-hidden>
                0{i + 1}
              </span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
