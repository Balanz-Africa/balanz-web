import { useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { ApiError } from "../../lib/api";
import { BtnArrow, Icon } from "../site/Icon";
import { useDash } from "./DashboardContext";

interface PinConfirmProps {
  /** Small line above the summary, e.g. "You're buying". */
  eyebrow: string;
  summary: ReactNode;
  detail?: ReactNode;
  /** Button text, e.g. "Pay ₦1,000". */
  payLabel: string;
  /**
   * Do the money movement. Throw on failure; PinConfirm decides what to show.
   * `idempotencyKey` is stable across a network retry and renewed after any
   * answer from the server, so a retry can never pay twice.
   */
  onConfirm: (pin: string, idempotencyKey: string) => Promise<void>;
  onCancel: () => void;
}

/**
 * The one "confirm with your transaction PIN" step for every money movement on
 * the web (data, airtime, send, withdraw). The backend requires the PIN on all
 * of them; a wrong PIN can be retried in place.
 */
export function PinConfirm({ eyebrow, summary, detail, payLabel, onConfirm, onCancel }: PinConfirmProps) {
  const { balance, notify, busy, setBusy } = useDash();
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState("");
  const key = useRef(crypto.randomUUID());

  if (balance && balance.isPinSet === false) {
    return (
      <div className="ap-confirm">
        <div className="ap-confirm-summary">
          <span className="s-caption">{eyebrow}</span>
          <strong>{summary}</strong>
          {detail && <span className="s-caption">{detail}</span>}
        </div>
        <div className="s-alert ap-confirm-wide" role="note">
          <Icon name="lock" size={18} />
          <span>
            Payments are confirmed with your 4-digit transaction PIN. Set one in the Balanz
            app (Profile → Transaction PIN), then come back here.
          </span>
        </div>
        <div className="ap-confirm-actions">
          <a className="s-btn s-btn-secondary" href="/download">
            Get the app
          </a>
          <button type="button" className="s-btn s-btn-ghost" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </div>
    );
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (pin.length !== 4 || busy) return;
    setBusy(true);
    setPinError("");
    try {
      await onConfirm(pin, key.current);
    } catch (error) {
      if (!(error instanceof ApiError)) {
        // No answer from the server: keep the key so a retry is the same payment.
        setPinError("Couldn't reach Balanz. Check your connection and try again.");
        return;
      }
      key.current = crypto.randomUUID();
      if (error.code === "INVALID_PIN") {
        setPin("");
        setPinError(error.message);
        return;
      }
      onCancel();
      notify({
        tone: "error",
        text:
          error.code === "PIN_NOT_SET"
            ? "Set your transaction PIN in the Balanz app first (Profile → Transaction PIN), then try again."
            : error.message,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="ap-confirm" onSubmit={submit} aria-label="Confirm with your PIN">
      <div className="ap-confirm-summary">
        <span className="s-caption">{eyebrow}</span>
        <strong>{summary}</strong>
        {detail && <span className="s-caption">{detail}</span>}
      </div>
      <label className={pinError ? "s-field is-error" : "s-field"}>
        Transaction PIN
        <input
          autoFocus
          required
          type="password"
          inputMode="numeric"
          autoComplete="off"
          pattern="[0-9]{4}"
          maxLength={4}
          placeholder="4-digit PIN"
          value={pin}
          onChange={(event) => setPin(event.target.value.replace(/\D/g, "").slice(0, 4))}
        />
        {pinError && <small>{pinError}</small>}
      </label>
      <div className="ap-confirm-actions">
        <button className="s-btn s-btn-primary" disabled={busy || pin.length !== 4}>
          {busy ? "Working…" : payLabel}
          <BtnArrow />
        </button>
        <button type="button" className="s-btn s-btn-ghost" disabled={busy} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
