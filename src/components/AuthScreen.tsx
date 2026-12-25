import { useState } from "react";
import type { FormEvent } from "react";
import { ApiError, request } from "../lib/api";
import { AuthLayout, FormAlert } from "./AuthLayout";
import { BtnArrow } from "./site/Icon";
import type { AuthPayload, Screen } from "../types/balanz";
import { PasswordInput } from "./PasswordInput";

interface AuthScreenProps {
  mode: Extract<Screen, "signin" | "signup">;
  onBack: () => void;
  onSwitch: () => void;
  onVerifyEmail: (email: string) => void;
  onForgotPassword: (email?: string) => void;
  onAuthenticated: (payload: AuthPayload) => void;
}

const ALREADY_REGISTERED = "This email is already registered.";

export function AuthScreen({
  mode,
  onBack,
  onSwitch,
  onVerifyEmail,
  onForgotPassword,
  onAuthenticated,
}: AuthScreenProps) {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const isSignIn = mode === "signin";

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const payload = await request<AuthPayload>(
        `/auth/${isSignIn ? "signin" : "signup"}`,
        {
          method: "POST",
          body: JSON.stringify(
            isSignIn
              ? { email: form.email, password: form.password }
              : {
                  email: form.email,
                  password: form.password,
                  displayName: form.name,
                },
          ),
        },
      );
      onAuthenticated(payload);
    } catch (submitError) {
      if (
        !isSignIn &&
        submitError instanceof ApiError &&
        submitError.status === 409
      ) {
        setError(ALREADY_REGISTERED);
        return;
      }
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Authentication failed",
      );
    } finally {
      setBusy(false);
    }
  };

  const switchTo = (target: "signin" | "signup") => {
    if (target === mode) return;
    setError("");
    onSwitch();
  };

  return (
    <AuthLayout onBack={onBack} backLabel="Back to Balanz">
      <form className="ap-form" onSubmit={submit}>
        <div className="s-tabs" role="group" aria-label="Sign in or create an account">
          <button
            type="button"
            aria-pressed={isSignIn}
            className={isSignIn ? "on" : undefined}
            onClick={() => switchTo("signin")}
          >
            Sign in
          </button>
          <button
            type="button"
            aria-pressed={!isSignIn}
            className={!isSignIn ? "on" : undefined}
            onClick={() => switchTo("signup")}
          >
            Create account
          </button>
        </div>

        <div className="ap-form-head">
          <h2>{isSignIn ? "Welcome back." : "Create your Balanz account."}</h2>
          <p>
            {isSignIn
              ? "Sign in to see all your money."
              : "It takes a minute. You'll verify your email next."}
          </p>
        </div>

        {!isSignIn && (
          <label className="s-field">
            Your name
            <input
              required
              autoComplete="name"
              placeholder="e.g. Tolu Adebayo"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
            />
          </label>
        )}
        <label className="s-field">
          Email address
          <input
            required
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
          />
        </label>
        <label className="s-field">
          Password
          <PasswordInput
            required
            minLength={8}
            autoComplete={isSignIn ? "current-password" : "new-password"}
            placeholder={isSignIn ? "Your password" : "At least 8 characters"}
            value={form.password}
            onChange={(event) =>
              setForm({ ...form, password: event.target.value })
            }
          />
        </label>
        {isSignIn && (
          <button
            type="button"
            className="ap-link ap-form-end"
            onClick={() => onForgotPassword(form.email)}
          >
            Forgot password?
          </button>
        )}

        <button className="s-btn s-btn-primary" disabled={busy}>
          {busy ? "Please wait…" : isSignIn ? "Sign in" : "Create account"}
          <BtnArrow />
        </button>

        {error && <FormAlert tone="error">{error}</FormAlert>}
        {!isSignIn && error === ALREADY_REGISTERED && (
          <button
            type="button"
            className="s-btn s-btn-secondary"
            onClick={() => onVerifyEmail(form.email)}
          >
            Verify this email instead
          </button>
        )}

        <p className="ap-form-foot">
          {isSignIn ? "New to Balanz?" : "Already have an account?"}{" "}
          <button
            type="button"
            className="ap-link"
            onClick={() => switchTo(isSignIn ? "signup" : "signin")}
          >
            {isSignIn ? "Create an account" : "Sign in"}
          </button>
        </p>
      </form>
    </AuthLayout>
  );
}
