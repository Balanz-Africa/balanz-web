import { useCallback, useEffect, useState } from "react";
import { RefreshCw, Send } from "lucide-react";
import { ApiError } from "../lib/api";
import { listContact, replyContact, setContactStatus } from "./adminApi";
import { formatDate } from "./format";
import type { ContactMessage, ContactStatus } from "./types";

const REPLY_MAX = 5000;
const TABS: { value: ContactStatus; label: string }[] = [
  { value: "new", label: "Waiting" },
  { value: "done", label: "Done" },
];

interface InboxProps {
  token: string;
  onAuthError: () => void;
  /** How many wait for an answer, for the number beside "Inbox". */
  onWaiting: (count: number) => void;
}

/** Messages from the website's contact page: read them, answer by email, or mark them done. */
export default function Inbox({ token, onAuthError, onWaiting }: InboxProps) {
  const [status, setStatus] = useState<ContactStatus>("new");
  const [messages, setMessages] = useState<ContactMessage[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const inbox = await listContact(token, status);
      setMessages(inbox.messages);
      onWaiting(inbox.waiting);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return onAuthError();
      setError(err instanceof ApiError ? err.message : "Could not load messages.");
    } finally {
      setLoading(false);
    }
  }, [token, status, onAuthError, onWaiting]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <>
      <div className="admin-main-head">
        <div>
          <span className="eyebrow">Support</span>
          <h1>Inbox</h1>
        </div>
        <div className="admin-head-controls">
          <button className="button secondary" type="button" onClick={load} disabled={loading}>
            <RefreshCw size={16} className={loading ? "admin-spin" : undefined} aria-hidden="true" />
            Refresh
          </button>
        </div>
      </div>
      <div className="admin-tabs" role="tablist">
        {TABS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={status === value}
            className={`admin-tab${status === value ? " is-active" : ""}`}
            onClick={() => {
              if (value === status) return;
              setMessages(null);
              setDone(null);
              setStatus(value);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="admin-notify-hint admin-inbox-hint">
        From the website's contact page. Anyone can type any email there, so check who it is before
        you talk about an account or money.
      </p>

      {error ? <output className="admin-error">{error}</output> : null}
      {done ? <output className="admin-notify-done">{done}</output> : null}

      <div className="tr-stack">
        {messages?.map((message) => (
          <Message
            key={message.id}
            message={message}
            token={token}
            onAuthError={onAuthError}
            onChanged={(result) => {
              setDone(result);
              load();
            }}
          />
        ))}
        {messages?.length === 0 ? (
          <div className="tr-card admin-empty">
            {status === "new" ? "Nobody is waiting for an answer." : "Nothing here yet."}
          </div>
        ) : null}
      </div>
    </>
  );
}

interface MessageProps {
  message: ContactMessage;
  token: string;
  onAuthError: () => void;
  onChanged: (result: string) => void;
}

function Message({ message, token, onAuthError, onChanged }: MessageProps) {
  const [writing, setWriting] = useState(false);
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const act = async (action: () => Promise<unknown>, result: string) => {
    setBusy(true);
    setError(null);
    try {
      await action();
      onChanged(result);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return onAuthError();
      setError(err instanceof ApiError ? err.message : "That didn't work. Refresh before you try again.");
    } finally {
      setBusy(false);
    }
  };

  const waiting = message.status === "new";
  return (
    <section className="tr-card admin-contact" aria-label={`Message from ${message.name}`}>
      <div className="admin-customer-head">
        <div>
          <h2 className="tr-title">{message.name}</h2>
          <div className="admin-sub">{message.email}</div>
          <div className="admin-sub">
            {message.topic} · {formatDate(message.sentAt)}
          </div>
        </div>
      </div>
      <p className="admin-contact-text">{message.message}</p>

      {message.reply ? (
        <div className="admin-contact-reply">
          <div className="admin-sub">
            {message.handledBy} replied{message.repliedAt ? ` · ${formatDate(message.repliedAt)}` : ""}
          </div>
          <p className="admin-contact-text">{message.reply}</p>
        </div>
      ) : !waiting ? (
        <div className="admin-sub">Marked done by {message.handledBy}, without a reply.</div>
      ) : null}

      {writing ? (
        <form
          className="admin-notify"
          onSubmit={(event) => {
            event.preventDefault();
            act(() => replyContact(token, message.id, reply.trim()), `Reply sent to ${message.email}.`);
          }}
        >
          <label className="admin-field">
            <span>Your reply</span>
            <textarea
              className="admin-input"
              required
              rows={6}
              maxLength={REPLY_MAX}
              value={reply}
              disabled={busy}
              onChange={(e) => setReply(e.target.value)}
            />
          </label>
          <p className="admin-notify-hint">
            It opens with "Hi {message.name}," and shows what they wrote at the bottom. You can reply
            once, and it can't be taken back.
          </p>
          <div className="admin-notify-actions">
            <button className="button dark" type="submit" disabled={busy || !reply.trim()}>
              <Send size={16} aria-hidden="true" />
              {busy ? "Sending…" : "Send reply"}
            </button>
            <button
              className="button secondary"
              type="button"
              disabled={busy}
              onClick={() => setWriting(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="admin-notify-actions">
          {!message.reply ? (
            <button className="button dark" type="button" onClick={() => setWriting(true)} disabled={busy}>
              Reply
            </button>
          ) : null}
          <button
            className="button secondary"
            type="button"
            disabled={busy}
            onClick={() =>
              act(
                () => setContactStatus(token, message.id, waiting ? "done" : "new"),
                waiting ? "Marked as done." : "Moved back to waiting.",
              )
            }
          >
            {waiting ? "Mark as done" : "Move back to waiting"}
          </button>
        </div>
      )}
      {error ? <output className="admin-error">{error}</output> : null}
    </section>
  );
}
