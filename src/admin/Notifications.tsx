import { useCallback, useEffect, useState, type FormEvent } from "react";
import { RefreshCw, Send } from "lucide-react";
import { ApiError } from "../lib/api";
import { getNotifications, sendNotification } from "./adminApi";
import { formatDate } from "./format";
import type { NotificationsOverview, SentNotification } from "./types";

const TITLE_MAX = 60;
const BODY_MAX = 200;
/** Long enough for Apple and Google to have answered. */
const RESULT_AFTER_MS = 25_000;

const phones = (n: number) => `${n.toLocaleString("en-NG")} ${n === 1 ? "phone" : "phones"}`;

function resultOf(m: SentNotification): { text: string; bad?: boolean } {
  if (m.status === "failed") return { text: "Not sent", bad: true };
  if (m.delivered !== undefined) {
    return { text: `Reached ${m.delivered} of ${phones(m.recipients)}`, bad: m.delivered === 0 };
  }
  if (m.status === "sent") return { text: `Sent to ${m.accepted ?? 0} of ${phones(m.recipients)}` };
  return { text: "Sending" };
}

interface NotificationsProps {
  token: string;
  onAuthError: () => void;
}

/** Write a push notification to every customer, or to one, and see how past ones went. */
export default function Notifications({ token, onAuthError }: NotificationsProps) {
  const [overview, setOverview] = useState<NotificationsOverview | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [toEveryone, setToEveryone] = useState(true);
  const [email, setEmail] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  // Kept until the message changes, so trying again can't send it twice.
  const [id, setId] = useState(() => crypto.randomUUID());
  const [confirming, setConfirming] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      setOverview(await getNotifications(token));
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return onAuthError();
      setLoadError(err instanceof ApiError ? err.message : "Could not load notifications.");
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

  /** Any change makes it a new message, which has to be reviewed again. */
  const edit = (change: () => void) => {
    change();
    setId(crypto.randomUUID());
    setConfirming(false);
    setSendError(null);
    setSentTo(null);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!confirming) return setConfirming(true);
    setSending(true);
    setSendError(null);
    try {
      const result = await sendNotification(token, {
        id,
        title: title.trim(),
        body: body.trim(),
        email: toEveryone ? undefined : email.trim(),
      });
      edit(() => {
        setTitle("");
        setBody("");
      });
      setSentTo(result.recipients);
      load();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return onAuthError();
      setSendError(err instanceof ApiError ? err.message : "Could not send it. Try again.");
    } finally {
      setSending(false);
    }
  };

  const nobody = toEveryone && overview?.phones === 0;
  const ready = title.trim() && body.trim() && (toEveryone || email.trim()) && !nobody;
  const audience = toEveryone
    ? overview
      ? phones(overview.phones)
      : "everyone"
    : email.trim();

  return (
    <>
      <div className="admin-main-head">
        <div>
          <span className="eyebrow">Customers</span>
          <h1>Notifications</h1>
        </div>
        <div className="admin-head-controls">
          <button className="button secondary" type="button" onClick={load} disabled={loading}>
            <RefreshCw size={16} className={loading ? "admin-spin" : undefined} aria-hidden="true" />
            Refresh
          </button>
        </div>
      </div>

      {loadError ? <output className="admin-error">{loadError}</output> : null}

      <form className="tr-card admin-notify" onSubmit={submit}>
        <fieldset className="admin-notify-to" disabled={sending}>
          <legend>Send to</legend>
          <label>
            <input
              type="radio"
              name="audience"
              checked={toEveryone}
              onChange={() => edit(() => setToEveryone(true))}
            />
            Everyone
          </label>
          <label>
            <input
              type="radio"
              name="audience"
              checked={!toEveryone}
              onChange={() => edit(() => setToEveryone(false))}
            />
            One customer
          </label>
        </fieldset>
        {toEveryone ? (
          overview && (
            <p className="admin-notify-hint">
              {phones(overview.phones)} can be reached, out of {overview.customers} customers. The
              rest haven't turned notifications on in the app.
            </p>
          )
        ) : (
          <label className="admin-field">
            <span>Customer's email</span>
            <input
              className="admin-input"
              type="email"
              required
              autoComplete="off"
              value={email}
              disabled={sending}
              onChange={(e) => edit(() => setEmail(e.target.value))}
            />
          </label>
        )}

        <label className="admin-field">
          <span>
            Title ({title.length}/{TITLE_MAX})
          </span>
          <input
            className="admin-input"
            required
            maxLength={TITLE_MAX}
            value={title}
            disabled={sending}
            onChange={(e) => edit(() => setTitle(e.target.value))}
          />
        </label>
        <label className="admin-field">
          <span>
            Message ({body.length}/{BODY_MAX})
          </span>
          <textarea
            className="admin-input"
            required
            rows={3}
            maxLength={BODY_MAX}
            value={body}
            disabled={sending}
            onChange={(e) => edit(() => setBody(e.target.value))}
          />
        </label>
        <p className="admin-notify-hint">
          This shows on people's lock screens, so leave out balances and personal details.
        </p>

        {sendError ? <output className="admin-error">{sendError}</output> : null}
        {sentTo !== null ? (
          <output className="admin-notify-done">
            On its way to {phones(sentTo)}. The result shows below in about half a minute.
          </output>
        ) : null}

        <div className="admin-notify-actions">
          {confirming ? (
            <>
              <button className="button dark" type="submit" disabled={sending}>
                <Send size={16} aria-hidden="true" />
                {sending ? "Sending…" : `Send to ${audience}`}
              </button>
              <button
                className="button secondary"
                type="button"
                disabled={sending}
                onClick={() => setConfirming(false)}
              >
                Keep editing
              </button>
              <span className="admin-notify-hint">It can't be taken back once sent.</span>
            </>
          ) : (
            <button className="button dark" type="submit" disabled={!ready}>
              Review and send
            </button>
          )}
        </div>
      </form>

      <div className="admin-table-wrap">
        <table className="admin-table admin-table--dense admin-table--cards">
          <thead>
            <tr>
              <th>Message</th>
              <th>Sent to</th>
              <th>Result</th>
              <th>When</th>
            </tr>
          </thead>
          <tbody>
            {overview?.history.map((m) => {
              const result = resultOf(m);
              return (
                <tr key={m.id}>
                  <td>
                    <div className="admin-strong">{m.title}</div>
                    <div className="admin-sub">{m.body}</div>
                  </td>
                  <td data-label="Sent to">{m.toEveryone ? "Everyone" : (m.to ?? "One customer")}</td>
                  <td data-label="Result">
                    <div className={result.bad ? "admin-error" : undefined}>{result.text}</div>
                    {m.problem ? <div className="admin-sub">{m.problem}</div> : null}
                  </td>
                  <td data-label="When">
                    <div>{formatDate(m.sentAt)}</div>
                    <div className="admin-sub">{m.adminEmail}</div>
                  </td>
                </tr>
              );
            })}
            {overview && overview.history.length === 0 ? (
              <tr>
                <td colSpan={4} className="admin-empty">
                  Nothing sent yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </>
  );
}
