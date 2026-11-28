import type { ReactNode } from "react";
import { Icon } from "../site/Icon";

// Copy: design/copy/faq.md. Keep answers to what the product does today; no
// unbacked security, regulatory or pricing claims.
const FAQS: { q: string; a: ReactNode }[] = [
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
    a: (
      <>
        In the app, go to Profile → Delete account and confirm with your PIN. Your balance
        must be ₦0 first. Full details are on the{" "}
        <a href="/delete-account">Delete your account</a> page.
      </>
    ),
  },
];

export function LandingFaq() {
  return (
    <section id="faq" className="s-section lp-faq-section" aria-labelledby="faq-title">
      <div className="container lp-faq">
        <h2 id="faq-title" className="s-h2">
          Questions, answered.
        </h2>
        {FAQS.map((item, i) => (
          <details key={item.q} open={i === 0}>
            <summary>
              {item.q}
              <span className="lp-chev" aria-hidden>
                <Icon name="chevronDown" size={18} />
              </span>
            </summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
