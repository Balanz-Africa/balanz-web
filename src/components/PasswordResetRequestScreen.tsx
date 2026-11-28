import { useState } from "react";
import type { FormEvent } from "react";
import { request } from "../lib/api";
import { AuthLayout, FormAlert } from "./AuthLayout";
import { BtnArrow, Icon } from "./site/Icon";

interface PasswordResetRequestScreenProps {
  initialEmail?: string;
  token?: string;
  onBack: () => void;
}

export function PasswordResetRequestScreen({
  initialEmail = "",
  token,
  onBack,
}: PasswordResetRequestScreenProps) {
  const [email, setEmail] = useState(initialEmail);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");

    try {
      await request(
        "/auth/forgot-password",
        {
          method: "POST",
          body: JSON.stringify({ email }),
        },
        token,
      );
      setMessage(
        "If an account exists for this email, a password reset link has been sent.",
      );
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Could not request a password reset",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout onBack={onBack} backLabel="Back">
      <form className="ap-form" onSubmit={submit}>
        <div className="ap-form-head">
          <span className="ap-icon-well">
            <Icon name="key" size={24} />
          </span>
          <h2>Reset your password.</h2>
          <p>We'll email you a reset link. The link expires after one hour.</p>
        </div>
        <label className="s-field">
          Email address
          <input
            required
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
        <button className="s-btn s-btn-primary" disabled={busy}>
          {busy ? "Sending…" : "Send reset link"}
          <BtnArrow />
        </button>
        {message && <FormAlert tone="success">{message}</FormAlert>}
        {error && <FormAlert tone="error">{error}</FormAlert>}
      </form>
    </AuthLayout>
  );
}
