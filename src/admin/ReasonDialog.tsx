import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Loader2, X } from "lucide-react";
import { ApiError } from "../lib/api";

const REASON_MIN = 5;
const REASON_MAX = 300;

interface ReasonDialogProps {
  title: string;
  /** What will happen, in plain words. */
  children: ReactNode;
  confirmLabel: string;
  onConfirm: (reason: string) => Promise<void>;
  onClose: () => void;
  onAuthError: () => void;
}

/** Confirm something that changes a customer's money or account. A reason is required and recorded. */
export default function ReasonDialog({
  title,
  children,
  confirmLabel,
  onConfirm,
  onClose,
  onAuthError,
}: ReasonDialogProps) {
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, onClose]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await onConfirm(reason.trim());
      onClose();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return onAuthError();
      setError(
        err instanceof ApiError
          ? err.message
          : "No answer from the server. Close this and refresh to see whether it went through.",
      );
      setBusy(false);
    }
  };

  return (
    <div className="admin-modal-backdrop" role="dialog" aria-modal="true" aria-label={title}>
      <form className="admin-modal admin-reason-dialog" onSubmit={submit}>
        <header className="admin-modal-head">
          <h2>{title}</h2>
          <button
            className="admin-icon-button"
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>
        <div className="admin-modal-foot">
          <div className="admin-reason-text">{children}</div>
          <label className="admin-field">
            <span>Reason (saved with your name)</span>
            <textarea
              className="admin-input"
              autoFocus
              required
              rows={3}
              minLength={REASON_MIN}
              maxLength={REASON_MAX}
              value={reason}
              disabled={busy}
              onChange={(e) => setReason(e.target.value)}
            />
          </label>
          {error ? <output className="admin-error">{error}</output> : null}
          <div className="admin-actions">
            <button className="button secondary" type="button" onClick={onClose} disabled={busy}>
              Cancel
            </button>
            <button
              className="button dark"
              type="submit"
              disabled={busy || reason.trim().length < REASON_MIN}
            >
              {busy ? <Loader2 size={16} className="admin-spin" aria-hidden="true" /> : null}
              {confirmLabel}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
