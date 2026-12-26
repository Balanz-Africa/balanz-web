import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { RefreshCw, Send } from "lucide-react";
import { ApiError } from "../lib/api";
import { getEmails, previewEmail, sendEmail } from "./adminApi";
import { Audience, SentMessages } from "./MessageParts";
import type { EmailsOverview, SentEmail } from "./types";

const SUBJECT_MAX = 100;
const BODY_MAX = 5000;
const RESULT_AFTER_MS = 6_000;
/** Resend's free plan sends 100 emails a day, sign-up codes included. */
const FREE_DAILY_LIMIT = 100;

const people = (n: number) => `${n.toLocaleString("en-NG")} ${n === 1 ? "customer" : "customers"}`;

function resultOf(email: SentEmail): { text: string; bad?: boolean } {
  if (email.status === "sending") return { text: "Sending" };
  if (email.status === "failed") return { text: "Not sent", bad: true };
  const all = email.accepted === email.recipients;
  return {
    text: all
      ? `Sent to ${people(email.recipients)}`
      : `Sent to ${email.accepted ?? 0} of ${people(email.recipients)}`,
    bad: !all,
  };
}

function reachOf({ customers, reachable, unsubscribed }: EmailsOverview): string {
  const reach = `${reachable} of ${people(customers)} can be emailed. The rest haven't confirmed their email`;
  const rest = unsubscribed > 0 ? `${reach}, or have unsubscribed (${unsubscribed}).` : `${reach}.`;
  return reachable > FREE_DAILY_LIMIT * 0.8
    ? `${rest} Resend's free plan sends only ${FREE_DAILY_LIMIT} emails a day, and sign-up codes count too.`
    : rest;
}

interface EmailsProps {
  token: string;
  onAuthError: () => void;
  tabs: ReactNode;
}

/** Write an email to every customer, or to one, check it, send it, and see how past ones went. */
export default function Emails({ token, onAuthError, tabs }: EmailsProps) {
  const [overview, setOverview] = useState<EmailsOverview | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [toEveryone, setToEveryone] = useState(true);
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  // Kept until the email changes, so trying again can't send it twice.
  const [id, setId] = useState(() => crypto.randomUUID());
  /** The finished email. Nothing is sent until it has been seen. */
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      setOverview(await getEmails(token));
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return onAuthError();
      setLoadError(err instanceof ApiError ? err.message : "Could not load emails.");
    } finally {
      setLoading(false);
    }
  }, [token, onAuthError]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (sentTo === null) return;
    const timer = setTimeout(load, RESULT_AFTER_MS);
    return () => clearTimeout(timer);
  }, [sentTo, load]);

  /** Any change makes it a new email, which has to be reviewed again. */
  const edit = (change: () => void) => {
    change();
    setId(crypto.randomUUID());
    setPreview(null);
    setError(null);
    setSentTo(null);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (preview === null) {
        setPreview((await previewEmail(token, body.trim())).html);
        return;
      }
      const result = await sendEmail(token, {
        id,
        subject: subject.trim(),
        body: body.trim(),
        email: toEveryone ? undefined : email.trim(),
      });
      edit(() => {
        setSubject("");
        setBody("");
      });
      setSentTo(result.recipients);
      load();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return onAuthError();
      setError(err instanceof ApiError ? err.message : "That didn't work. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const nobody = toEveryone && overview?.reachable === 0;
  const ready = subject.trim() && body.trim() && (toEveryone || email.trim()) && !nobody;
  const audience = toEveryone
    ? overview
      ? people(overview.reachable)
      : "everyone"
    : email.trim();

  return (
    <>
      <div className="admin-main-head">
        <div>
          <span className="eyebrow">Customers</span>
          <h1>Messages</h1>
        </div>
        <div className="admin-head-controls">
          <button className="button secondary" type="button" onClick={load} disabled={loading}>
            <RefreshCw size={16} className={loading ? "admin-spin" : undefined} aria-hidden="true" />
            Refresh
          </button>
        </div>
      </div>
      {tabs}

      {loadError ? <output className="admin-error">{loadError}</output> : null}

      <form className="tr-card admin-notify" onSubmit={submit}>
        <Audience
          toEveryone={toEveryone}
          email={email}
          disabled={busy}
          onToEveryone={(everyone) => edit(() => setToEveryone(everyone))}
          onEmail={(value) => edit(() => setEmail(value))}
          reach={overview && reachOf(overview)}
        />

        <label className="admin-field">
          <span>
            Subject ({subject.length}/{SUBJECT_MAX})
          </span>
          <input
            className="admin-input"
            required
            maxLength={SUBJECT_MAX}
            value={subject}
            disabled={busy}
            onChange={(e) => edit(() => setSubject(e.target.value))}
          />
        </label>
        <label className="admin-field">
          <span>Message</span>
          <textarea
            className="admin-input"
            required
            rows={8}
            maxLength={BODY_MAX}
            value={body}
            disabled={busy}
            onChange={(e) => edit(() => setBody(e.target.value))}
          />
        </label>
        <p className="admin-notify-hint">
          It opens with "Hi" and their first name, so start with your message. Leave an empty line
          between paragraphs. An unsubscribe link is added at the bottom.
        </p>

        {preview !== null ? (
          <div className="admin-email-preview">
            <div>
              <span className="admin-sub">Subject</span>
              <div className="admin-strong">{subject.trim()}</div>
            </div>
            <iframe title="Preview of the email" sandbox="" srcDoc={preview} />
            <p className="admin-notify-hint">
              "Ada" is an example. Each customer sees their own name.
            </p>
          </div>
        ) : null}

        {error ? <output className="admin-error">{error}</output> : null}
        {sentTo !== null ? (
          <output className="admin-notify-done">
            On its way to {people(sentTo)}. The result shows below in a few seconds.
          </output>
        ) : null}

        <div className="admin-notify-actions">
          {preview !== null ? (
            <>
              <button className="button dark" type="submit" disabled={busy}>
                <Send size={16} aria-hidden="true" />
                {busy ? "Sending…" : `Send to ${audience}`}
              </button>
              <button
                className="button secondary"
                type="button"
                disabled={busy}
                onClick={() => setPreview(null)}
              >
                Keep editing
              </button>
              <span className="admin-notify-hint">It can't be taken back once sent.</span>
            </>
          ) : (
            <button className="button dark" type="submit" disabled={!ready || busy}>
              {busy ? "Loading…" : "Preview"}
            </button>
          )}
        </div>
      </form>

      <SentMessages
        messages={overview?.history.map((m) => ({ ...m, heading: m.subject, result: resultOf(m) }))}
      />
    </>
  );
}
