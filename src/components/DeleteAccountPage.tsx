import { LegalLayout, SUPPORT_EMAIL, ToConfirm, ToFill } from "./LegalLayout";

/**
 * Public account-deletion page (Google Play "delete account URL"). Describes
 * the real in-app flow (Profile → Personal information → Delete account → PIN) and the email fallback.
 * Keep it in step with DELETE /users/me in balanz-backend.
 */
export function DeleteAccountPage() {
  const mailto = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
    "Delete my Balanz account",
  )}`;

  return (
    <LegalLayout
      pill="Balanz account"
      title="Delete your Balanz account"
      lead="You can delete your Balanz account at any time from inside the app. If you can't get into the app, email us and we'll do it for you."
      draft
      sections={[
        {
          id: "in-app",
          title: "Delete your account in the app",
          body: (
            <ol>
              <li>Open the Balanz app and sign in.</li>
              <li>
                Tap <strong>Profile</strong>, then <strong>Personal information</strong>, then{" "}
                <strong>Delete account</strong>.
              </li>
              <li>Read what will be deleted and what is kept, then tap <strong>Continue</strong>.</li>
              <li>
                Enter your 4-digit transaction PIN to confirm. You'll be signed out
                and your account is deleted straight away.
              </li>
            </ol>
          ),
        },
        {
          id: "before",
          title: "Before you start",
          body: (
            <>
              <p>We can only delete an account once no money is left in it or on its way:</p>
              <ul>
                <li>
                  Your wallet balance must be ₦0. Withdraw any remaining balance to
                  your bank account first.
                </li>
                <li>Your savings must be empty. Move them back to your wallet, breaking any lock, and withdraw the money.</li>
                <li>No bank withdrawal can still be processing.</li>
                <li>No data, airtime, electricity, TV or exam PIN purchase can still be processing.</li>
              </ul>
              <p>
                Deletion is confirmed with your transaction PIN. If you've forgotten
                it, reset it from the transaction PIN screen in the app first.
              </p>
            </>
          ),
        },
        {
          id: "deleted",
          title: "What we delete",
          body: (
            <ul>
              <li>Your name and display name.</li>
              <li>
                Your email address. It is replaced with an anonymous placeholder, so
                you can no longer sign in, and you can use the address to open a new
                account later.
              </li>
              <li>Your device's push-notification token and your referral code.</li>
              <li>The messages we sent you in the app.</li>
              <li>Messages you sent us from the contact page with the email on your account.</li>
              <li>
                The banks you linked, with their balances and transactions. We also
                ask our bank-linking partner to disconnect them.
              </li>
              <li>
                Your Balanz account number, if you have one. Don't send money to it
                after you delete your account.
              </li>
              <li>Access to the account: you are signed out on every device.</li>
            </ul>
          ),
        },
        {
          id: "kept",
          title: "What we keep, and for how long",
          body: (
            <>
              <p>
                We keep records of your wallet funding, transfers, withdrawals,
                purchases and savings, and your identity checks. Your Balanz profile no longer carries your name or email
                address, but some of these records can still name you: an identity
                check, for example, holds the name on your ID.
              </p>
              <p>
                We keep them for <ToConfirm>5 years after your account is closed</ToConfirm>,
                which is how long Nigerian anti-money-laundering law asks for, and then
                delete them.
              </p>
            </>
          ),
        },
        {
          id: "email",
          title: "Can't use the app?",
          body: (
            <>
              <p>
                Email <a href={mailto}>{SUPPORT_EMAIL}</a> from the email address on
                your Balanz account with the subject "Delete my Balanz account". We
                may ask you to confirm it's you before we delete anything. The same
                zero-balance rule applies.
              </p>
              <p>
                We'll reply within <ToFill>number of business days support takes to process a request</ToFill>.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
