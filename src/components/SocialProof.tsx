// Honest "how it works" section. The previous version showed invented usage
// stats, app-store ratings and testimonials; don't bring those back until they
// are real and can be backed up.
const STEPS = [
  { value: "1", label: "Create your account and verify your email" },
  { value: "2", label: "Fund your Balanz wallet" },
  { value: "3", label: "Buy data and airtime, send money, save, or withdraw to your bank" },
];

const POINTS = [
  {
    title: "Data and airtime in a few taps",
    body: "Top up any MTN, Airtel, Glo or 9mobile number straight from your wallet balance.",
  },
  {
    title: "Your money, back in your bank",
    body: "Withdraw your wallet balance to a Nigerian bank account whenever you need it.",
  },
];

export function SocialProof() {
  return (
    <section id="about" className="section social">
      <div className="container social-grid">
        <div>
          <span className="pill pill-light">How it works</span>
          <h2 style={{ marginTop: 16 }}>One wallet for everyday spending and saving.</h2>
          <div className="stat-row">
            {STEPS.map((step) => (
              <div className="stat" key={step.value}>
                <strong>{step.value}</strong>
                <span>{step.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="quote-grid">
          {POINTS.map((point) => (
            <div className="quote-card" key={point.title}>
              <strong>{point.title}</strong>
              <p style={{ marginTop: 8 }}>{point.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
