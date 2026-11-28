import { LegalLayout, SUPPORT_EMAIL, ToFill } from "./LegalLayout";

/**
 * Terms of service SCAFFOLD. Section headings only; every legal statement is a
 * <ToFill> placeholder for the business (with legal advice) to write. Do not
 * replace placeholders with invented text.
 */
export function TermsPage() {
  return (
    <LegalLayout
      pill="Legal"
      title="Terms of service"
      lead="The rules for using the Balanz app and website."
      updated={<ToFill>date these terms take effect</ToFill>}
      draft
      sections={[
        {
          id: "about",
          title: "About these terms",
          body: <p><ToFill>who the agreement is with (company details) and how a user accepts it</ToFill></p>,
        },
        {
          id: "eligibility",
          title: "Who can use Balanz",
          body: <p><ToFill>minimum age, residency and verification requirements</ToFill></p>,
        },
        {
          id: "account",
          title: "Your account and security",
          body: <p><ToFill>user responsibilities for their password, transaction PIN and device; what to do if the account is compromised</ToFill></p>,
        },
        {
          id: "wallet",
          title: "Your wallet",
          body: <p><ToFill>how funding works, who holds the funds, transaction limits by verification level</ToFill></p>,
        },
        {
          id: "transfers",
          title: "Transfers and withdrawals",
          body: <p><ToFill>sending to other Balanz users, withdrawing to a bank account, processing times, failed and reversed payments</ToFill></p>,
        },
        {
          id: "data-airtime",
          title: "Data and airtime purchases",
          body: <p><ToFill>how purchases are fulfilled, wrong-number purchases, refunds for failed purchases</ToFill></p>,
        },
        {
          id: "savings",
          title: "Savings goals",
          body: <p><ToFill>how savings goals work; whether any interest is paid</ToFill></p>,
        },
        {
          id: "fees",
          title: "Fees",
          body: <p><ToFill>all fees, or a statement that there are none</ToFill></p>,
        },
        {
          id: "prohibited",
          title: "Things you must not do",
          body: <p><ToFill>prohibited uses (fraud, money laundering, abuse of referrals, etc.)</ToFill></p>,
        },
        {
          id: "closing",
          title: "Suspending or closing an account",
          body: (
            <>
              <p><ToFill>when Balanz may freeze, suspend or close an account</ToFill></p>
              <p>
                You can close your account yourself at any time once your balance
                is ₦0. See <a href="/delete-account">how to delete your Balanz account</a>.
              </p>
            </>
          ),
        },
        {
          id: "liability",
          title: "Liability",
          body: <p><ToFill>limits of liability and disclaimers, as advised by counsel</ToFill></p>,
        },
        {
          id: "disputes",
          title: "Complaints and disputes",
          body: <p><ToFill>complaint process, timelines and escalation</ToFill></p>,
        },
        {
          id: "law",
          title: "Governing law",
          body: <p><ToFill>governing law and jurisdiction</ToFill></p>,
        },
        {
          id: "changes",
          title: "Changes to these terms",
          body: <p><ToFill>how users are told about changes</ToFill></p>,
        },
        {
          id: "contact",
          title: "Contact us",
          body: (
            <p>
              Email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
            </p>
          ),
        },
      ]}
    />
  );
}
