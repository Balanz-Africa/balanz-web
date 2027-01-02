import { BUSINESS } from "./businessDetails";
import { LegalLayout, SUPPORT_EMAIL } from "./LegalLayout";

/**
 * Privacy policy. What it says about data comes from the code in
 * balanz-backend and balanzz, so keep it in step when either starts collecting,
 * sharing or deleting something new.
 */
export function PrivacyPage() {
  const mail = <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>;
  return (
    <LegalLayout
      pill="Legal"
      title="Privacy policy"
      lead="What Balanz knows about you, why we need it, who else sees it, and what you can ask us to do."
      updated={BUSINESS.updated}
      draft={BUSINESS.incomplete}
      sections={[
        {
          id: "who-we-are",
          title: "Who we are",
          body: (
            <>
              <p>
                Balanz is run by {BUSINESS.name}, registered with the Corporate Affairs Commission in
                Nigeria (number {BUSINESS.number}), at {BUSINESS.address}. In this policy, "we" and
                "Balanz" mean that business.
              </p>
              <p>
                We decide how and why your personal information is used, which makes us the data
                controller under the Nigeria Data Protection Act 2023. We're registered with the Nigeria
                Data Protection Commission (registration NDPC/DCP/09976). This policy covers the Balanz
                app and website.
              </p>
            </>
          ),
        },
        {
          id: "what-we-collect",
          title: "Information we collect",
          body: (
            <>
              <h3>Your account</h3>
              <p>
                Your email address, your name, your password and your 4-digit transaction PIN. The
                password and PIN are stored scrambled, so nobody at Balanz can read them. If you
                signed up with a friend's referral code, we keep a record of that too.
              </p>
              <h3>Identity checks</h3>
              <p>
                We check your identity only when you enter your NIN or BVN and ask us to. We do it to
                confirm who you are, to raise your limits and to create your own account number.
              </p>
              <p>
                We send the number to the partner that checks it (see{" "}
                <a href="#sharing">Who we share it with</a>). For a NIN, we compare the name and date
                of birth you typed with the record that comes back. For a BVN, you enter a code sent
                to the phone or email on your BVN.
              </p>
              <p>
                We keep the number and, if the check passes, the name, date of birth, gender and phone
                number on the record. All of this is encrypted. We don't keep the photo or anything
                else that comes back. If you upload a document, we keep the file.
              </p>
              <h3>Your wallet</h3>
              <p>
                Your balance and every payment in or out: money added, transfers, withdrawals,
                savings and refunds. For a withdrawal we keep the account number, bank and account
                name. For data, airtime, TV, electricity and exam PINs we keep the phone, meter,
                smartcard or JAMB Profile number, any PIN or token you bought and, where the provider gives it, the customer's name.
              </p>
              <h3>Banks you link</h3>
              <p>
                If you link a bank account: the bank, the account name, part of the account number,
                the balance and the transactions. You sign in to your bank on our partner Mono's
                screen, so we never see your bank password. This access is read-only. We can't move
                money out of a linked bank.
              </p>
              <h3>When you write to us</h3>
              <p>
                If you use our contact page: your name, your email address and what you wrote, so we
                can answer you.
              </p>
              <h3>Your device</h3>
              <p>
                A code that lets us send notifications to your phone, if you allow them. Our servers
                also record technical details such as your IP address and the time of a request. If
                the app crashes, we get a report of what went wrong, with emails, long numbers and
                sign-in codes masked.
              </p>
              <p>
                If you use fingerprint or face unlock, your phone does the check. Your fingerprint or
                face never reaches us.
              </p>
            </>
          ),
        },
        {
          id: "how-we-use",
          title: "How we use your information",
          body: (
            <>
              <p>We use it only for these reasons:</p>
              <ul>
                <li>
                  <strong>To run your account</strong>: move your money, make purchases, show your
                  balances and send receipts and alerts. We need this to keep our agreement with you.
                </li>
                <li>
                  <strong>To follow the law</strong>: check who our customers are, watch for money
                  laundering and keep financial records.
                </li>
                <li>
                  <strong>To keep Balanz safe</strong>: stop fraud, limit password and PIN guessing,
                  and find and fix faults. This is a legitimate interest we share with you.
                </li>
                <li>
                  <strong>To tell you what's new</strong>: we may email you news about Balanz. Every
                  one has an unsubscribe link, and you'll still get codes and receipts.
                </li>
                <li>
                  <strong>Because you said yes</strong>: checking your NIN or BVN, linking a bank and
                  getting phone notifications. You can change your mind at any time.
                </li>
              </ul>
              <p>We don't sell your information, and we don't show you adverts based on it.</p>
            </>
          ),
        },
        {
          id: "sharing",
          title: "Who we share it with",
          body: (
            <>
              <p>
                We share only what each company needs to do its part of the job:
              </p>
              <ul>
                <li>
                  <strong>Flutterwave</strong> receives your money and sends your withdrawals. It
                  gets your name, email, payment details and the account you're paying. To create your own
                  account number, it also gets your NIN or BVN.
                </li>
                <li>
                  <strong>Dojah</strong> checks your NIN. It gets the NIN you enter and sends back the
                  details registered with it.
                </li>
                <li>
                  <strong>Mono</strong> checks your BVN, may check your NIN, and connects the banks you
                  link.
                </li>
                <li>
                  <strong>VTpass</strong> delivers data, airtime, TV, electricity and exam PINs. It
                  gets the phone, meter, smartcard or JAMB Profile number and the amount.
                </li>
                <li>
                  <strong>Companies that run our systems</strong>: Heroku, Neon and Cloudflare (servers,
                  database and files), Vercel (website), Resend (email), Expo, Google and Apple (phone
                  notifications) and Sentry (crash reports).
                </li>
              </ul>
              <p>
                When you send money, the other person sees your name, or your email address if you
                haven't given a name. If you share a receipt, whoever you send it to sees what's on it.
              </p>
              <p>
                We also give information to the police, a court or a regulator when the law requires
                it.
              </p>
            </>
          ),
        },
        {
          id: "transfers",
          title: "Information outside Nigeria",
          body: (
            <p>
              Some of the companies that run our systems keep information outside Nigeria, including in
              the United States, where our database is. We use them because we can't run your account
              without them, and their data protection terms say they must keep your information safe and
              use it only to provide their service to us.
            </p>
          ),
        },
        {
          id: "retention",
          title: "How long we keep it",
          body: (
            <>
              <p>
                We keep your information while your account is open. After you close it, we keep
                payment and identity records for 5 years, because Nigerian
                anti-money-laundering law asks for that, and then delete them.
              </p>
              <p>
                Messages we send you stay in the app for 90 days, and go as soon as you delete your
                account. So do messages you sent us from the contact page with the email address on
                your account.
              </p>
              <p>
                Your name, email address and notification code are removed from your profile as soon as
                you delete your account. The{" "}
                <a href="/delete-account">Delete your account</a> page says exactly what goes and what
                stays.
              </p>
            </>
          ),
        },
        {
          id: "security",
          title: "How we protect it",
          body: (
            <>
              <ul>
                <li>Your NIN, BVN and the results of identity checks are encrypted in our database.</li>
                <li>Information travels between your device and our servers over an encrypted connection.</li>
                <li>Every payment needs your transaction PIN, and 5 wrong tries lock it for 30 minutes.</li>
                <li>You confirm your email address before you can move money.</li>
              </ul>
              <p>
                No system is perfectly safe. If a breach is likely to put you at serious risk, we'll
                tell you and the Nigeria Data Protection Commission.
              </p>
            </>
          ),
        },
        {
          id: "your-rights",
          title: "Your rights and choices",
          body: (
            <>
              <p>You can ask us to:</p>
              <ul>
                <li>give you a copy of the information we hold about you;</li>
                <li>correct something that's wrong;</li>
                <li>delete information we no longer need to keep;</li>
                <li>stop or limit how we use it, or move it to another company;</li>
                <li>remove a bank you linked.</li>
              </ul>
              <p>
                Email {mail} from the address on your account. We'll reply within 30 days. You can turn notifications off in your phone's
                settings.
              </p>
              <p>
                You can delete your account from inside the app. See{" "}
                <a href="/delete-account">how to delete your Balanz account</a>.
              </p>
              <p>
                If you're not happy with how we handle your information, you can complain to the Nigeria
                Data Protection Commission at <a href="https://ndpc.gov.ng">ndpc.gov.ng</a>.
              </p>
            </>
          ),
        },
        {
          id: "children",
          title: "Children",
          body: (
            <p>
              Balanz is for people aged 18 and over. If we learn that someone
              younger has an account, we'll close it and return any money in it.
            </p>
          ),
        },
        {
          id: "website",
          title: "This website",
          body: (
            <p>
              We don't use advertising or tracking cookies. When you sign in on the web, your browser
              keeps you signed in until you close the tab, and remembers if you chose to hide your
              balance. Our fonts load from Google, so Google sees your IP address.
            </p>
          ),
        },
        {
          id: "changes",
          title: "Changes to this policy",
          body: (
            <p>
              If we change something that matters to you, we'll tell you by email or in the app before
              it takes effect. The date at the top shows the latest version.
            </p>
          ),
        },
        {
          id: "contact",
          title: "Contact us",
          body: (
            <p>
              Questions about this policy or your information: email {mail}.{" "}
              {BUSINESS.dataContact} is responsible for data protection at Balanz and answers at the same
              address.
            </p>
          ),
        },
      ]}
    />
  );
}
