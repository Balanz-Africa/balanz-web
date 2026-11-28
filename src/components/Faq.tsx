import { useState } from "react";
import { Plus } from "lucide-react";

// Keep answers to what the product does today; no unbacked security,
// regulatory or pricing claims.
const FAQS = [
  {
    q: "What can I do with Balanz today?",
    a: "Fund your wallet, buy data and airtime for MTN, Airtel, Glo and 9mobile numbers, send money to other Balanz users, put money aside in savings goals, and withdraw your balance to a Nigerian bank account.",
  },
  {
    q: "How is my wallet protected?",
    a: "Every transfer, purchase and withdrawal needs your 4-digit transaction PIN, and too many wrong attempts lock the PIN for 30 minutes. You can also require fingerprint or face unlock to open the app.",
  },
  {
    q: "How do I get my money out?",
    a: "Withdraw your wallet balance to your Nigerian bank account from the app. Money in a savings goal can be moved back to your wallet first.",
  },
  {
    q: "How do I delete my account?",
    a: "In the app, go to Profile → Delete account and confirm with your PIN. Your balance must be ₦0 first. Full details are on the Delete your account page linked at the bottom of this site.",
  },
];

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="section">
      <div className="container">
        <div className="features-head faq-head">
          <span className="pill pill-brand">Good to know</span>
          <h2 className="section-title" style={{ marginTop: 16 }}>
            Questions, answered.
          </h2>
          <p className="section-lead">
            Everything you might be wondering before you get started.
          </p>
        </div>
        <div className="faq-list">
          {FAQS.map((item, i) => {
            const isOpen = open === i;
            return (
              <div className={isOpen ? "faq-item open" : "faq-item"} key={item.q}>
                <button
                  className="faq-q"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : i)}
                >
                  <span className="faq-num">{i + 1}</span>
                  {item.q}
                  <Plus className="faq-toggle" size={20} />
                </button>
                <div className="faq-a">{item.a}</div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
