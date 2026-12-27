import type { ReactNode } from "react";
import { Icon } from "../site/Icon";

// Copy: design/copy/faq.md. Keep answers to what the product does today; no
// unbacked security, regulatory or bank-count claims.
const FAQS: { q: string; a: ReactNode }[] = [
  {
    q: "What does Balanz do?",
    a: "Balanz shows all your money in one app. Link your Nigerian bank accounts to see every balance and transaction together, with one total. You also get a Balanz wallet to fund, send to other Balanz users, pay for data and airtime, save toward goals and withdraw to your bank.",
  },
  {
    q: "Which banks can I link?",
    a: "Most Nigerian banks, through our bank-linking partner. You pick your bank and sign in on their secure screen inside the app.",
  },
  {
    q: "Can Balanz move money from my linked banks?",
    a: "No. Linked banks are read-only: Balanz sees balances and transactions but can't move money out of them. Only your Balanz wallet can send or pay, and every payment needs your PIN.",
  },
  {
    q: "How is my wallet protected?",
    a: "Every transfer, purchase and withdrawal needs your 4-digit transaction PIN, and too many wrong attempts lock the PIN for 30 minutes. You can also require fingerprint or face unlock to open the app.",
  },
  {
    q: "How do I get my money out?",
    a: "Withdraw your wallet balance to your Nigerian bank account from the app. Money in a savings goal can be moved back to your wallet first. If you locked it until a date, you can break the lock and get all of it back.",
  },
  {
    q: "What does Balanz cost?",
    a: "Your first 3 withdrawals to a bank each day are free, then each one costs ₦10. You see the fee before you confirm. Sending to other Balanz users, adding money and saving are free, and we add nothing to the price of data, airtime or bills.",
  },
  {
    q: "How do I delete my account?",
    a: (
      <>
        In the app, go to Profile → Personal information → Delete account and confirm with your PIN. Your balance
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
