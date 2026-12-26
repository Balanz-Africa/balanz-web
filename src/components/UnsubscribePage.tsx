import { useState } from "react";
import { request } from "../lib/api";
import { SUPPORT_EMAIL } from "./LegalLayout";
import { SiteFooter } from "./SiteFooter";

/** Read once: the link in the email says whose it is, and proves it. */
const linkQuery = () => {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  const key = params.get("key");
  return id && key ? new URLSearchParams({ id, key }).toString() : null;
};

/**
 * Opened from the link at the bottom of our news emails. It asks first, because
 * mail apps open links by themselves to check them.
 */
export function UnsubscribePage() {
  const [query] = useState(linkQuery);
  const [subscribed, setSubscribed] = useState(true);
  const [changed, setChanged] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const change = async (wanted: boolean) => {
    setBusy(true);
    setFailed(false);
    try {
      await request(`/news/${wanted ? "subscribe" : "unsubscribe"}?${query}`, { method: "POST" });
      setSubscribed(wanted);
      setChanged(true);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  const [title, lead] = !query
    ? ["This link isn't complete", "Open the unsubscribe link again from the email we sent you."]
    : !changed
      ? [
          "Stop our news emails?",
          "You'll still get the emails your account needs, like sign-in codes and receipts.",
        ]
      : subscribed
        ? ["You're back on the list", "We'll email you when there's news about Balanz."]
        : [
            "You're unsubscribed",
            "We won't send you news anymore. You'll still get sign-in codes and receipts.",
          ];

  return (
    <main className="lp">
      <section className="lp-subhero lp-subhero-center s-backdrop unsubscribe">
        <div className="container lp-subhero-inner">
          <span className="s-eyebrow">Balanz emails</span>
          <h1>{title}</h1>
          <p className="s-lead" aria-live="polite">
            {lead}
          </p>
          {query ? (
            <button
              type="button"
              className={`s-btn ${subscribed ? "s-btn-primary" : "s-btn-secondary"}`}
              disabled={busy}
              onClick={() => change(!subscribed)}
            >
              {subscribed ? "Unsubscribe" : "Undo"}
            </button>
          ) : null}
          {failed ? (
            <p role="alert">
              That didn't work. Try again, or email{" "}
              <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> and we'll do it for you.
            </p>
          ) : null}
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
