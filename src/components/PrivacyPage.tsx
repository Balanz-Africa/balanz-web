import { LegalLayout, SUPPORT_EMAIL, ToFill } from "./LegalLayout";

/**
 * Privacy policy SCAFFOLD. Section headings only; every legal statement is a
 * <ToFill> placeholder for the business (with legal advice) to write. Do not
 * replace placeholders with invented text.
 */
export function PrivacyPage() {
  return (
    <LegalLayout
      pill="Legal"
      title="Privacy policy"
      lead="How Balanz collects, uses and protects your personal information."
      updated={<ToFill>date this policy takes effect</ToFill>}
      draft
      sections={[
        {
          id: "who-we-are",
          title: "Who we are",
          body: (
            <p>
              <ToFill>registered company name, registration number and address; who the data controller is</ToFill>
            </p>
          ),
        },
        {
          id: "what-we-collect",
          title: "Information we collect",
          body: (
            <>
              <h3>Account information</h3>
              <p><ToFill>what is collected at sign-up (e.g. email, name) and why</ToFill></p>
              <h3>Identity verification</h3>
              <p><ToFill>what identity details and documents are collected for verification, and why</ToFill></p>
              <h3>Transactions</h3>
              <p>
                <ToFill>wallet funding, transfers, withdrawals (including bank account details), data and airtime purchases (including recipient phone numbers), savings</ToFill>
              </p>
              <h3>Device and usage information</h3>
              <p><ToFill>device identifiers, push-notification tokens, logs, analytics if any</ToFill></p>
            </>
          ),
        },
        {
          id: "how-we-use",
          title: "How we use your information",
          body: <p><ToFill>each purpose and its legal basis under the NDPA / applicable law</ToFill></p>,
        },
        {
          id: "sharing",
          title: "Who we share it with",
          body: (
            <p>
              <ToFill>each third party that receives personal data (payment processing, data/airtime provider, identity verification, email, hosting, storage, notifications) and why</ToFill>
            </p>
          ),
        },
        {
          id: "transfers",
          title: "International transfers",
          body: <p><ToFill>whether data is stored or processed outside Nigeria, and the safeguards used</ToFill></p>,
        },
        {
          id: "retention",
          title: "How long we keep it",
          body: <p><ToFill>retention periods for account data, transaction records and identity documents, and the rules that require them</ToFill></p>,
        },
        {
          id: "security",
          title: "How we protect it",
          body: <p><ToFill>security measures you can stand behind</ToFill></p>,
        },
        {
          id: "your-rights",
          title: "Your rights and choices",
          body: (
            <>
              <p><ToFill>rights to access, correct, object, port and complain (including to the NDPC), and how to exercise them</ToFill></p>
              <p>
                You can delete your account from inside the app. See{" "}
                <a href="/delete-account">how to delete your Balanz account</a>.
              </p>
            </>
          ),
        },
        {
          id: "children",
          title: "Children",
          body: <p><ToFill>minimum age and how under-age accounts are handled</ToFill></p>,
        },
        {
          id: "changes",
          title: "Changes to this policy",
          body: <p><ToFill>how users are told about changes</ToFill></p>,
        },
        {
          id: "contact",
          title: "Contact us",
          body: (
            <p>
              Questions about this policy or your data: email{" "}
              <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.{" "}
              <ToFill>data protection officer contact, if appointed</ToFill>
            </p>
          ),
        },
      ]}
    />
  );
}
