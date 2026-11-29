import { useEffect, useId, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { createPortal } from "react-dom";
import { ApiError } from "../../lib/api";
import { BalanzLoader } from "../site/BalanzLoader";
import { BtnArrow, Icon, type IconName } from "../site/Icon";
import { useDash } from "./DashboardContext";

/** What the money movement led to; shown on the modal's second screen. */
export interface ConfirmResult {
  tone: "success" | "processing" | "failed";
  title: string;
  message?: string;
  details?: { label: string; value: string }[];
}

interface PinConfirmProps {
  /** Small line above the summary, e.g. "You're buying". */
  eyebrow: string;
  summary: ReactNode;
  detail?: ReactNode;
  /** Button text, e.g. "Pay ₦1,000". */
  payLabel: string;
  /**
   * Do the money movement and describe the outcome. Throw on failure;
   * PinConfirm decides what to show. `idempotencyKey` is stable across a
   * network retry and renewed after any answer from the server, so a retry can
   * never pay twice.
   */
  onConfirm: (pin: string, idempotencyKey: string) => Promise<ConfirmResult>;
  /** Called when the modal closes; `result` is set if a payment went through. */
  onClose: (result?: ConfirmResult) => void;
}

const RESULT_LOOK: Record<ConfirmResult["tone"], { icon: IconName; cls: string }> = {
  success: { icon: "check", cls: "is-success" },
  processing: { icon: "clock", cls: "is-processing" },
  failed: { icon: "alert", cls: "is-failed" },
};

/**
 * The "confirm with your transaction PIN" modal for every money movement on
 * the web (data, airtime, send, withdraw). Step 1 reviews the payment and
 * takes the PIN (a wrong PIN is retried in place); step 2 shows the outcome.
 * Centered dialog on desktop, bottom sheet on phones.
 */
export function PinConfirm({ eyebrow, summary, detail, payLabel, onConfirm, onClose }: PinConfirmProps) {
  const { balance, busy, setBusy } = useDash();
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState("");
  const [result, setResult] = useState<ConfirmResult | null>(null);
  // This modal's own payment in flight (busy is dashboard-wide).
  const [paying, setPaying] = useState(false);
  const key = useRef(crypto.randomUUID());
  const titleId = useId();
  const doneRef = useRef<HTMLButtonElement>(null);
  const pinNotSet = balance?.isPinSet === false;

  const close = () => {
    if (busy) return; // never close mid-payment
    onClose(result && result.tone !== "failed" ? result : undefined);
  };

  // Modal behaviour: lock page scroll, Escape closes, focus returns on close.
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
      previouslyFocused?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  useEffect(() => {
    if (result) doneRef.current?.focus();
  }, [result]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (pin.length !== 4 || busy) return;
    setBusy(true);
    setPaying(true);
    setPinError("");
    try {
      setResult(await onConfirm(pin, key.current));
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
      setResult({
        tone: "failed",
        title: error.code === "PIN_LOCKED" ? "PIN locked" : "That didn't go through",
        message:
          error.code === "PIN_NOT_SET"
            ? "Set your transaction PIN in the Balanz app first (Profile → Transaction PIN), then try again."
            : error.message,
      });
    } finally {
      setBusy(false);
      setPaying(false);
    }
  };

  const look = result ? RESULT_LOOK[result.tone] : null;

  return createPortal(
    <div
      className="ap ap-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className="ap-modal" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        {!busy && (
          <button type="button" className="ap-modal-close" onClick={close} aria-label="Close">
            <Icon name="close" size={20} />
          </button>
        )}

        {paying ? (
          <div className="ap-processing">
            <h2 id={titleId} className="bz-sr">Processing payment</h2>
            <BalanzLoader size={120} label={summary} hint="Working on it. Please keep this page open." />
          </div>
        ) : result && look ? (
          <div className={`ap-result ${look.cls}`} role="status" aria-live="polite">
            <span className="ap-result-icon" aria-hidden>
              <Icon name={look.icon} size={30} strokeWidth={2} />
            </span>
            <h2 id={titleId}>{result.title}</h2>
            {result.message && <p>{result.message}</p>}
            {result.details && result.details.length > 0 && (
              <dl className="ap-kv">
                {result.details.map((d) => (
                  <div key={d.label}>
                    <dt>{d.label}</dt>
                    <dd>{d.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <button ref={doneRef} type="button" className="s-btn s-btn-primary ap-modal-cta" onClick={close}>
              Done
            </button>
          </div>
        ) : pinNotSet ? (
          <div className="ap-modal-body">
            <span className="s-caption">{eyebrow}</span>
            <h2 id={titleId}>{summary}</h2>
            {detail && <p className="s-caption">{detail}</p>}
            <div className="s-alert" role="note">
              <Icon name="lock" size={18} />
              <span>
                Payments are confirmed with your 4-digit transaction PIN. Set one in the Balanz app
                (Profile → Transaction PIN), then come back here.
              </span>
            </div>
            <a className="s-btn s-btn-primary ap-modal-cta" href="/download">
              Get the app
            </a>
          </div>
        ) : (
          <form className="ap-modal-body" onSubmit={submit}>
            <span className="s-caption">{eyebrow}</span>
            <h2 id={titleId}>{summary}</h2>
            {detail && <p className="s-caption">{detail}</p>}
            <label className={pinError ? "s-field ap-pin-field is-error" : "s-field ap-pin-field"}>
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
            <button className="s-btn s-btn-primary ap-modal-cta" disabled={busy || pin.length !== 4}>
              {busy ? "Working…" : payLabel}
              <BtnArrow />
            </button>
            <button type="button" className="s-btn s-btn-ghost ap-modal-cta" disabled={busy} onClick={close}>
              Cancel
            </button>
          </form>
        )}
      </div>
    </div>,
    document.body,
  );
}
