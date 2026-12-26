import { m } from "framer-motion";
import { useRise } from "../site/motion";

// Copy: design/copy/fees.md. Real fees only. The withdrawal fee is set in
// balanz-backend (PAYOUT_FEE_MINOR, PAYOUT_FREE_PER_DAY); change both together,
// along with the Terms page.
const WITHDRAWALS = ["Free", "Free", "Free", "₦10"];

const FEES: { what: string; note: string; price: string }[] = [
  {
    what: "Withdraw to a bank",
    note: "The count starts again at midnight. If a withdrawal fails, its fee comes back too.",
    price: "3 free a day, then ₦10 each",
  },
  { what: "Send to a Balanz user", note: "To anyone with a Balanz account.", price: "Free" },
  {
    what: "Add money",
    note: "Your own bank may charge you for the transfer.",
    price: "Free",
  },
  {
    what: "Data, airtime, TV, electricity and exam PINs",
    note: "You pay the price you see. We add nothing on top.",
    price: "No extra charge",
  },
  { what: "Savings goals", note: "Putting money in and taking it out.", price: "Free" },
  { what: "Linking your banks", note: "And keeping your Balanz account.", price: "Free" },
];

export function Fees() {
  const rise = useRise();
  return (
    <section id="fees" className="s-section lp-fees-section" aria-labelledby="fees-title">
      <div className="container lp-fees">
        <m.div {...rise()}>
          <span className="s-kicker">Fees</span>
          <h2 id="fees-title" className="s-h2">
            One small fee. You see it before you pay.
          </h2>
          <p className="s-lead">
            Your first 3 bank withdrawals each day are free. After that, each one costs ₦10.
          </p>
          <ol className="lp-fee-count" aria-label="Fee for each bank withdrawal in one day">
            {WITHDRAWALS.map((price, i) => (
              <li key={i} className={price === "Free" ? undefined : "is-paid"}>
                <small>{i < 3 ? `Withdrawal ${i + 1}` : "4 and after"}</small>
                <strong>{price}</strong>
              </li>
            ))}
          </ol>
        </m.div>
        <m.dl className="lp-fee-list" {...rise(1)}>
          {FEES.map((fee) => (
            <div key={fee.what}>
              <dt>
                {fee.what}
                <span>{fee.note}</span>
              </dt>
              <dd>{fee.price}</dd>
            </div>
          ))}
        </m.dl>
      </div>
    </section>
  );
}
