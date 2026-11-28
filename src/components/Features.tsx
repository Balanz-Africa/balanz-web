import { ArrowRight, PiggyBank, Smartphone, Wallet } from "lucide-react";

const FEATURES = [
  {
    icon: Wallet,
    title: "One wallet",
    kicker: "Fund, send, withdraw",
    body: "Fund your Balanz wallet, send money to other Balanz users, and withdraw to your Nigerian bank account when you need it.",
    primary: false,
  },
  {
    icon: Smartphone,
    title: "Data and airtime",
    kicker: "MTN, Airtel, Glo, 9mobile",
    body: "Buy data bundles and airtime for yourself or anyone else straight from your wallet balance, confirmed with your PIN.",
    primary: true,
  },
  {
    icon: PiggyBank,
    title: "Savings goals",
    kicker: "Put money aside",
    body: "Create a goal, move money into it from your wallet, and track how close you are. Move it back whenever you need it.",
    primary: false,
  },
];

export function Features() {
  return (
    <section id="features" className="section">
      <div className="container">
        <div className="features-head">
          <span className="pill pill-brand">How Balanz helps</span>
          <h2 className="section-title" style={{ marginTop: 16 }}>
            Everyday money, in one app.
          </h2>
          <p className="section-lead">
            Keep your spending money, data top-ups and savings in one place.
          </p>
        </div>
        <div className="feature-grid">
          {FEATURES.map(({ icon: Icon, title, kicker, body, primary }) => (
            <article
              key={title}
              className={primary ? "feature-card is-primary" : "feature-card"}
            >
              <span className="feature-ico">
                <Icon size={24} />
              </span>
              <h3>{title}</h3>
              <p className="feature-kicker">{kicker}</p>
              <p>{body}</p>
              <a className="feature-link" href="#faq">
                Learn more <ArrowRight size={15} />
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
