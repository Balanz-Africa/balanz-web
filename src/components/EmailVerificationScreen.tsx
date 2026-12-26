import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { ApiError, request } from "../lib/api";
import { AuthLayout, FormAlert } from "./AuthLayout";
import { BtnArrow, Icon } from "./site/Icon";

interface EmailVerificationScreenProps {
  email: string;
  onBack: () => void;
  onVerified: () => void | Promise<void>;
}

export function EmailVerificationScreen({
  email: initialEmail,
  onBack,
  onVerified,
}: EmailVerificationScreenProps) {
  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setTimeout(
      () => setResendCooldown((seconds) => seconds - 1),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [resendCooldown]);

  const verify = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    try {
      await request("/auth/verify-otp", {
        method: "POST",
        body: JSON.stringify({ email, otp }),
      });
      await onVerified();
    } catch (verifyError) {
      setError(
        verifyError instanceof Error
          ? verifyError.message
          : "Could not verify your email",
      );
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    setBusy(true);
    setError("");
    setMessage("");

    try {
      await request("/auth/resend-otp", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setMessage("A new verification code has been sent.");
      setResendCooldown(60);
    } catch (resendError) {
      setError(
        resendError instanceof ApiError && resendError.status === 429
          ? "Too many requests. Please wait a few minutes before trying again."
          : resendError instanceof Error
            ? resendError.message
            : "Could not resend the verification code",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout onBack={onBack} backLabel="Back">
      <form className="ap-form" onSubmit={verify}>
        <div className="ap-form-head">
          <span className="ap-icon-well">
            <Icon name="mail" size={24} />
          </span>
          <h2>Verify your email.</h2>
          <p>
            Enter the six-digit code we sent to your email before you link banks
            or move money.
          </p>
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
        <label className="s-field">
          Verification code
          <input
            required
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            placeholder="6-digit code"
            value={otp}
            onChange={(event) => setOtp(event.target.value.replace(/\D/g, ""))}
          />
        </label>
        <button className="s-btn s-btn-primary" disabled={busy}>
          {busy ? "Please wait…" : "Verify email"}
          <BtnArrow />
        </button>
        {message && <FormAlert tone="success">{message}</FormAlert>}
        {error && <FormAlert tone="error">{error}</FormAlert>}
        <p className="ap-form-foot">
          Didn’t receive it?{" "}
          <button
            type="button"
            className="ap-link"
            onClick={() => void resend()}
            disabled={busy || resendCooldown > 0}
          >
            {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend code"}
          </button>
        </p>
      </form>
    </AuthLayout>
  );
}
