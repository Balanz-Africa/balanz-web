import { LegalLayout, SUPPORT_EMAIL, ToConfirm, ToFill } from "./LegalLayout";

/**
 * Terms of service, first draft. Fees, limits and refunds describe what
 * balanz-backend does (PAYOUT_FEE_MINOR, PAYOUT_FREE_PER_DAY, TIER_LIMITS), so
 * change them together. Items in <ToFill> and <ToConfirm> need the business;
 * the whole page needs a lawyer before `draft` comes off.
 */
const LIMITS = [
  { level: "Email confirmed", single: "₦5,000", daily: "₦20,000" },
  { level: "NIN verified", single: "₦20,000", daily: "₦50,000" },
  { level: "BVN verified", single: "₦200,000", daily: "₦500,000" },
];

export function TermsPage() {
  const mail = <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>;
  return (
    <LegalLayout
      pill="Legal"
      title="Terms of service"
      lead="The rules for using the Balanz app and website, in plain words."
      updated={<ToFill>date these terms take effect</ToFill>}
      draft
      sections={[
        {
          id: "about",
          title: "About these terms",
          body: (
            <>
              <p>
                These terms are an agreement between you and{" "}
                <ToFill>registered company name and RC or BN number</ToFill>, which runs Balanz ("we",
                "us"). By creating an account you accept them. If you don't agree, please don't use
                Balanz.
              </p>
              <p>
                Our <a href="/privacy">privacy policy</a> explains how we handle your information.
              </p>
            </>
          ),
        },
        {
          id: "eligibility",
          title: "Who can use Balanz",
          body: (
            <p>
              You must be <ToConfirm>18 or older</ToConfirm>, give us your real details, and confirm your
              email address before you move money. One person can have one account. You can't open one
              for someone else or let them use yours.
            </p>
          ),
        },
        {
          id: "account",
          title: "Your account and security",
          body: (
            <>
              <p>
                Keep your password and transaction PIN to yourself. Nobody from Balanz will ever ask
                for them. Anyone who has your PIN and your phone can spend your money.
              </p>
              <p>
                If you lose your phone, or see a payment you didn't make, change your password and
                email {mail} straight away so we can stop further payments.
              </p>
            </>
          ),
        },
        {
          id: "wallet",
          title: "Your wallet and limits",
          body: (
            <>
              <p>
                You add money by bank transfer to the account number we show you. It reaches your wallet
                once the transfer arrives, usually within minutes. For a one-time account number, send
                the exact amount shown before it expires.
              </p>
              <p>
                Balanz is not a bank. The money in your wallet is held by our payment partner,{" "}
                <ToConfirm>Flutterwave</ToConfirm>.{" "}
                <ToFill>
                  whether customers' money is kept apart from the company's own, and whether deposit
                  insurance (NDIC) covers it. Get this from Flutterwave in writing
                </ToFill>
              </p>
              <p>How much you can move depends on how far you've verified your identity:</p>
              <div className="legal-table">
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Your account</th>
                      <th scope="col">One payment</th>
                      <th scope="col">In a day</th>
                    </tr>
                  </thead>
                  <tbody>
                    {LIMITS.map((l) => (
                      <tr key={l.level}>
                        <th scope="row">{l.level}</th>
                        <td>{l.single}</td>
                        <td>{l.daily}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p>
                The single-payment limit also applies each time you add money. Money sitting in your
                wallet earns no interest.
              </p>
            </>
          ),
        },
        {
          id: "transfers",
          title: "Transfers and withdrawals",
          body: (
            <>
              <p>
                Transfers to other Balanz users arrive at once and can't be undone, so check the name
                before you confirm.
              </p>
              <p>
                Withdrawals to a bank usually arrive within minutes, but the other bank can take longer.
                "Sent" means our payment partner has accepted the transfer. If the bank can't take it,
                the money and any fee come back to your wallet.
              </p>
              <p>
                We show you the account name before you pay. If you send money to the wrong person, tell
                us quickly. We'll try to help, but we can't promise to get it back.
              </p>
            </>
          ),
        },
        {
          id: "purchases",
          title: "Data, airtime, TV, electricity and exam PINs",
          body: (
            <>
              <p>
                These come from the network or provider through our partner VTpass. Most arrive within
                minutes. If a purchase fails, the full amount goes back to your wallet.
              </p>
              <p>
                Check the phone, meter, smartcard or JAMB Profile number carefully. Once a purchase has been delivered
                we can't reverse it, even if the number was wrong.
              </p>
            </>
          ),
        },
        {
          id: "savings",
          title: "Savings",
          body: (
            <>
              <p>
                A savings goal sets aside money from your wallet. You can move it back at any time, for
                free. Closing a goal returns what's in it to your wallet.
              </p>
              <p>
                You can also lock an amount until a date you choose, from 7 days to 2 years away. On that
                day it goes back to your wallet by itself. You can break the lock before then: all of the
                money goes back to your wallet, for free.
              </p>
              <p>
                <strong>Savings goals and locked money don't earn interest.</strong>
              </p>
            </>
          ),
        },
        {
          id: "linked-banks",
          title: "Banks you link",
          body: (
            <p>
              You can link bank accounts through our partner Mono to see their balances and transactions
              in Balanz. We can only look: we can't move money from them. The figures are as recent as
              the last update from your bank, so check with your bank before relying on them.
            </p>
          ),
        },
        {
          id: "referrals",
          title: "Inviting friends",
          body: (
            <p>
              When a friend signs up with your code and adds money for the first time, you get the reward
              shown in the app, paid into your wallet. It's one reward for each friend. We may change or
              end the offer, and we can take back rewards earned with fake accounts.
            </p>
          ),
        },
        {
          id: "fees",
          title: "Fees",
          body: (
            <>
              <ul>
                <li>
                  <strong>Withdrawing to a bank:</strong> your first 3 each day are free, then ₦10 each.
                  The day starts at midnight, Nigerian time. A withdrawal that fails doesn't count.
                </li>
                <li>
                  <strong>Everything else</strong> on Balanz has no fee from us: adding money, sending to
                  another Balanz user, savings goals and linking banks. For data, airtime, TV,
                  electricity and exam PINs you pay the price shown.
                </li>
                <li>
                  <strong>Government charges</strong>, like stamp duty on larger bank transfers, aren't
                  ours. If one applies, it has its own line before you confirm.
                </li>
              </ul>
              <p>
                Your own bank may charge you for sending money to Balanz. We show any fee before you
                confirm, and we'll tell you before we raise a fee or add a new one.
              </p>
            </>
          ),
        },
        {
          id: "prohibited",
          title: "Things you must not do",
          body: (
            <>
              <p>You must not use Balanz to:</p>
              <ul>
                <li>break the law, launder money or pay for anything illegal;</li>
                <li>deceive anyone, or use someone else's identity, account or money;</li>
                <li>make or share fake or edited receipts;</li>
                <li>open extra accounts, or abuse referral rewards;</li>
                <li>break into, copy or disrupt our app or systems.</li>
              </ul>
            </>
          ),
        },
        {
          id: "closing",
          title: "Freezing or closing an account",
          body: (
            <>
              <p>
                We may freeze a payment or your account if we suspect fraud, if you break these terms, or
                if the law tells us to. We'll tell you why unless the law stops us. If we close your
                account, you can withdraw the money that's yours, unless the law says it must be held.
              </p>
              <p>
                You can close your account yourself at any time once your balance is ₦0. See{" "}
                <a href="/delete-account">how to delete your Balanz account</a>.
              </p>
            </>
          ),
        },
        {
          id: "liability",
          title: "What we're responsible for",
          body: (
            <>
              <p>
                If we make a mistake with your money, we'll put it right. Balanz also depends on banks,
                networks and partners, so it may sometimes be slow or unavailable.
              </p>
              <p>
                <ToConfirm>
                  We aren't responsible for losses caused by things outside our control, by sending money
                  to details you confirmed, or by someone using a PIN or password you shared.
                </ToConfirm>{" "}
                Nothing here takes away rights that Nigerian law gives you.
              </p>
            </>
          ),
        },
        {
          id: "disputes",
          title: "Complaints",
          body: (
            <>
              <p>
                Email {mail} with the payment's reference, which is on its receipt. We'll confirm we've
                got it within <ToConfirm>3 days</ToConfirm> and aim to settle it within{" "}
                <ToConfirm>14 days</ToConfirm>.
              </p>
              <p>
                If we can't settle it, you can go to{" "}
                <ToConfirm>
                  the Federal Competition and Consumer Protection Commission or the Central Bank of
                  Nigeria's consumer protection team
                </ToConfirm>
                .
              </p>
            </>
          ),
        },
        {
          id: "law",
          title: "Governing law",
          body: (
            <p>
              The laws of the Federal Republic of Nigeria apply to these terms, and{" "}
              <ToConfirm>Nigerian courts</ToConfirm> decide any dispute we can't settle between us.
            </p>
          ),
        },
        {
          id: "changes",
          title: "Changes to these terms",
          body: (
            <p>
              We'll tell you by email or in the app before an important change takes effect. If you don't
              agree with it, you can withdraw your money and close your account.
            </p>
          ),
        },
        {
          id: "contact",
          title: "Contact us",
          body: <p>Email {mail}.</p>,
        },
      ]}
    />
  );
}
