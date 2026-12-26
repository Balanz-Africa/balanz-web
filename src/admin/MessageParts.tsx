import { formatDate } from "./format";

interface AudienceProps {
  toEveryone: boolean;
  email: string;
  disabled: boolean;
  onToEveryone: (everyone: boolean) => void;
  onEmail: (email: string) => void;
  /** Who can be reached, shown when it goes to everyone. */
  reach: string | null;
}

/** Everyone, or one customer by email. */
export function Audience({ toEveryone, email, disabled, onToEveryone, onEmail, reach }: AudienceProps) {
  return (
    <>
      <fieldset className="admin-notify-to" disabled={disabled}>
        <legend>Send to</legend>
        <label>
          <input
            type="radio"
            name="audience"
            checked={toEveryone}
            onChange={() => onToEveryone(true)}
          />
          Everyone
        </label>
        <label>
          <input
            type="radio"
            name="audience"
            checked={!toEveryone}
            onChange={() => onToEveryone(false)}
          />
          One customer
        </label>
      </fieldset>
      {toEveryone ? (
        reach && <p className="admin-notify-hint">{reach}</p>
      ) : (
        <label className="admin-field">
          <span>Customer's email</span>
          <input
            className="admin-input"
            type="email"
            required
            autoComplete="off"
            value={email}
            disabled={disabled}
            onChange={(e) => onEmail(e.target.value)}
          />
        </label>
      )}
    </>
  );
}

export interface SentMessage {
  id: string;
  sentAt: string;
  heading: string;
  body: string;
  toEveryone: boolean;
  to: string | null;
  result: { text: string; bad?: boolean };
  problem?: string;
  adminEmail: string;
}

/** Past messages, newest first. Undefined while loading. */
export function SentMessages({ messages }: { messages?: SentMessage[] }) {
  return (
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
          {messages?.map((m) => (
            <tr key={m.id}>
              <td>
                <div className="admin-strong">{m.heading}</div>
                <div className="admin-sub admin-sent-body">{m.body}</div>
              </td>
              <td data-label="Sent to">{m.toEveryone ? "Everyone" : (m.to ?? "One customer")}</td>
              <td data-label="Result">
                <div className={m.result.bad ? "admin-error" : undefined}>{m.result.text}</div>
                {m.problem ? <div className="admin-sub">{m.problem}</div> : null}
              </td>
              <td data-label="When">
                <div>{formatDate(m.sentAt)}</div>
                <div className="admin-sub">{m.adminEmail}</div>
              </td>
            </tr>
          ))}
          {messages?.length === 0 ? (
            <tr>
              <td colSpan={4} className="admin-empty">
                Nothing sent yet.
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}
