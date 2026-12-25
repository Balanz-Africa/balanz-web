import { useState } from "react";
import type { FormEvent } from "react";
import { request } from "../lib/api";
import { AuthLayout, FormAlert } from "./AuthLayout";
import { BtnArrow, Icon } from "./site/Icon";
import { PasswordInput } from "./PasswordInput";

const MISMATCH = "Passwords do not match.";

interface ResetPasswordScreenProps {
  token: string;
  onComplete: () => void;
}

export function ResetPasswordScreen({
  token,
  onComplete,
}: ResetPasswordScreenProps) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (password !== confirmPassword) {
      setError(MISMATCH);
      return;
    }

    setBusy(true);
    setError("");
    try {
      await request("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, password }),
      });
      onComplete();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Could not reset your password",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout>
      <form className="ap-form" onSubmit={submit}>
        <div className="ap-form-head">
          <span className="ap-icon-well">
            <Icon name="lock" size={24} />
          </span>
          <h2>Choose a new password.</h2>
          <p>Use at least eight characters, including uppercase, lowercase, and a number.</p>
        </div>
        <label className="s-field">
          New password
          <PasswordInput
            required
            minLength={8}
            autoComplete="new-password"
            placeholder="At least 8 characters"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        <label className={error === MISMATCH ? "s-field is-error" : "s-field"}>
          Confirm new password
          <PasswordInput
            required
            minLength={8}
            autoComplete="new-password"
            placeholder="Type it again"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
          />
          {error === MISMATCH && <small>{MISMATCH}</small>}
        </label>
        <button className="s-btn s-btn-primary" disabled={busy || !token}>
          {busy ? "Updating…" : "Update password"}
          <BtnArrow />
        </button>
        {!token && (
          <FormAlert tone="error">
            This reset link is missing its token. Request a new link from the sign-in page.
          </FormAlert>
        )}
        {error && error !== MISMATCH && <FormAlert tone="error">{error}</FormAlert>}
      </form>
    </AuthLayout>
  );
}
