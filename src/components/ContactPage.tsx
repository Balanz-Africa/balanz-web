import { useState, type FormEvent } from "react";
import "../site.css";
import { ApiError, request } from "../lib/api";
import { FormAlert } from "./AuthLayout";
import { SiteFooter } from "./SiteFooter";
import { BtnArrow, Icon } from "./site/Icon";

const TOPICS = [
  { value: "money", label: "Money or a payment" },
  { value: "account", label: "My account" },
  { value: "question", label: "A question about Balanz" },
  { value: "business", label: "Business or partnership" },
  { value: "other", label: "Something else" },
];
const MESSAGE_MAX = 3000;

interface ContactPageProps {
  /** Filled in when they're signed in; they can still change it. */
  email?: string;
  name?: string;
}

/** Saved on our server and answered from the admin inbox, so it doesn't rely on email reaching us. */
export function ContactPage({ email: knownEmail = "", name: knownName = "" }: ContactPageProps) {
  // Empty until they type, because who is signed in can be known a moment after the page opens.
  const [typedName, setName] = useState<string | null>(null);
  const [typedEmail, setEmail] = useState<string | null>(null);
  const name = typedName ?? knownName;
  const email = typedEmail ?? knownEmail;
  const [topic, setTopic] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  // Kept while they try again, so one message can't be saved twice.
  const [id, setId] = useState(() => crypto.randomUUID());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sentTo, setSentTo] = useState("");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await request("/contact", {
        method: "POST",
        body: JSON.stringify({ id, name, email, topic, message, website }),
      });
      setSentTo(email.trim());
      setMessage("");
      setTopic("");
      setId(crypto.randomUUID());
      window.scrollTo({ top: 0 });
    } catch (err) {
      setError(
        err instanceof ApiError && err.status > 0 && err.status < 500
          ? err.message
          : "Your message didn't send. Check your connection and try again. What you wrote is still here.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="lp">
      <section className="lp-subhero s-backdrop">
        <div className="container lp-subhero-inner">
          <span className="s-eyebrow">Contact</span>
          <h1>{sentTo ? "We've got your message" : "Talk to us"}</h1>
          <p className="s-lead" aria-live="polite">
            {sentTo ? (
              <>
                We'll reply by email to <strong>{sentTo}</strong>. Check your spam folder too.
              </>
            ) : (
              "Ask a question or tell us what went wrong. We'll reply by email."
            )}
          </p>
        </div>
      </section>

      <section className="s-section lp-contact-section">
        <div className="container lp-contact">
          {sentTo ? (
            <div className="lp-contact-sent">
              <p>If your email address is wrong, send the message again with the right one.</p>
              <button type="button" className="s-btn s-btn-secondary" onClick={() => setSentTo("")}>
                Write another message
              </button>
            </div>
          ) : (
            <form className="lp-contact-form" onSubmit={submit}>
              <label className="s-field">
                Your name
                <input
                  required
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
              <label className="s-field">
                Your email
                <input
                  required
                  type="email"
                  maxLength={254}
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
              <label className="s-field">
                What is it about?
                <select
                  required
                  className="ap-select"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                >
                  <option value="" disabled>
                    Choose one
                  </option>
                  {TOPICS.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="s-field">
                Your message
                <textarea
                  required
                  minLength={10}
                  maxLength={MESSAGE_MAX}
                  rows={7}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </label>
              {/* Hidden from people; bots fill it in. */}
              <label className="lp-contact-trap" aria-hidden="true">
                Website
                <input
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </label>
              {error && <FormAlert tone="error">{error}</FormAlert>}
              <button className="s-btn s-btn-primary" disabled={busy}>
                {busy ? "Sending…" : "Send message"}
                <BtnArrow />
              </button>
            </form>
          )}

          <aside className="lp-contact-side">
            <div className="s-alert" role="note">
              <Icon name="lock" size={20} />
              <p>
                <strong>Never send your PIN, password, a code, your BVN or NIN.</strong> Nobody from
                Balanz will ask for them.
              </p>
            </div>
            <h2>If it's about a payment</h2>
            <p>These help us find it faster:</p>
            <ul>
              <li>the date and amount</li>
              <li>the reference on your receipt</li>
              <li>the email on your Balanz account</li>
            </ul>
            <p>
              For quick answers about fees, banks and safety, see the{" "}
              <a href="/#faq">common questions</a>.
            </p>
            <p className="lp-contact-email">
              You can also email us at{" "}
              <a href="mailto:support@balanzafrica.com.ng">support@balanzafrica.com.ng</a>.
            </p>
          </aside>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
