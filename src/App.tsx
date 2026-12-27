import { useCallback, useEffect, useState } from "react";
import { AuthScreen } from "./components/AuthScreen";
import { Dashboard } from "./components/Dashboard";
import { EmailVerificationScreen } from "./components/EmailVerificationScreen";
import { VerifyIdScreen } from "./components/VerifyIdScreen";
import { ContactPage } from "./components/ContactPage";
import { DownloadPage } from "./components/DownloadPage";
import { DeleteAccountPage } from "./components/DeleteAccountPage";
import { UnsubscribePage } from "./components/UnsubscribePage";
import { DesignSystemPage } from "./components/DesignSystemPage";
import { PrivacyPage } from "./components/PrivacyPage";
import { TermsPage } from "./components/TermsPage";
import { LandingPage } from "./components/LandingPage";
import { PasswordResetRequestScreen } from "./components/PasswordResetRequestScreen";
import { ResetPasswordScreen } from "./components/ResetPasswordScreen";
import { SiteHeader } from "./components/SiteHeader";
import { request } from "./lib/api";
import {
  dashboardRoute,
  pathForDashboard,
  pathForScreen,
  screenFromPath,
  type DashSection,
} from "./lib/routing";
import { clearSession, loadSession, restoreSession, saveSession } from "./lib/session";
import type { AccountNumber, AuthPayload, Balance, Notice, Screen, User } from "./types/balanz";
import { BalanzLoader } from "./components/site/BalanzLoader";

export default function App() {
  const [screen, setScreen] = useState<Screen>(() =>
    screenFromPath(window.location.pathname),
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [token, setToken] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [pendingAuth, setPendingAuth] = useState<AuthPayload | null>(null);
  const [balance, setBalance] = useState<Balance | null>(null);
  const [balanceError, setBalanceError] = useState("");
  const [notice, setNotice] = useState<Notice | null>(null);
  const [busy, setBusy] = useState(false);
  // True while tokens saved before a page refresh are being checked, so the
  // dashboard waits instead of bouncing to sign-in.
  const [restoring, setRestoring] = useState(() => loadSession() !== null);
  // Signed in, but the server couldn't be reached to open the dashboard.
  const [unreachable, setUnreachable] = useState(false);
  // Current path, so dashboard sub-pages re-render on navigation and back/forward.
  const [path, setPath] = useState(() => window.location.pathname);

  const navigate = (
    next: Screen,
    query?: Record<string, string | undefined>,
  ) => {
    setNotice(null);
    setScreen(next);
    setMenuOpen(false);
    const search = new URLSearchParams();
    Object.entries(query ?? {}).forEach(([key, value]) => {
      if (value) search.set(key, value);
    });
    const nextPath = pathForScreen(next);
    window.history.pushState({}, "", nextPath + (search.toString() ? "?" + search.toString() : ""));
    setPath(nextPath);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /** Move between dashboard sections (/dashboard/<section>/<sub>). */
  const goToDashboard = (section: DashSection, sub?: string) => {
    const nextPath = pathForDashboard(section, sub);
    if (nextPath !== window.location.pathname) window.history.pushState({}, "", nextPath);
    setPath(nextPath);
    setScreen("dashboard");
    window.scrollTo({ top: 0 });
  };

  useEffect(() => {
    const handlePopState = () => {
      setScreen(screenFromPath(window.location.pathname));
      setPath(window.location.pathname);
      setMenuOpen(false);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const restore = useCallback(() => {
    const stored = loadSession();
    if (!stored) return;
    setRestoring(true);
    setUnreachable(false);
    restoreSession(stored)
      .then((restored) => {
        if (!restored) return;
        setToken(restored.tokens.accessToken);
        setUser(restored.user);
      })
      .catch(() => setUnreachable(true)) // The stored tokens are kept, so "Try again" works.
      .finally(() => setRestoring(false));
  }, []);

  useEffect(restore, [restore]);

  // Pages that only make sense for someone signed in.
  const needsUser = screen === "dashboard" || screen === "verify-id";

  useEffect(() => {
    if (needsUser && !user && !restoring && !unreachable) {
      setScreen("signin");
      window.history.replaceState({}, "", pathForScreen("signin"));
    }
  }, [needsUser, user, restoring, unreachable]);

  const changeBalance = useCallback((next: Balance) => {
    setBalance(next);
    setBalanceError("");
  }, []);

  useEffect(() => {
    if (screen !== "dashboard" || !token) return;
    request<Balance>("/wallet/balance", {}, token)
      .then(changeBalance)
      .catch(() => setBalanceError("Couldn't load your wallet balance."));
  }, [screen, token, changeBalance]);

  const handleAuthenticated = (payload: AuthPayload) => {
    if (!payload.user.isVerified) {
      setPendingAuth(payload);
      navigate("verify-email", {
        email: payload.user.email,
        returnTo: "dashboard",
      });
      return;
    }

    saveSession(payload.tokens);
    setToken(payload.tokens.accessToken);
    setUser(payload.user);
    navigate("dashboard");
  };

  /** After the email code: the ID check, if that's what their account number waits for. */
  const continueSignUp = async (accessToken: string) => {
    const account = await request<AccountNumber>("/funding/account", {}, accessToken).catch(() => null);
    navigate(account?.status === "needs_id" ? "verify-id" : "dashboard");
  };

  const signOut = () => {
    // Revoke the token server-side too; a failure here must not block signing out.
    if (token) {
      request("/auth/signout", { method: "POST", body: "{}" }, token).catch(() => undefined);
    }
    clearSession();
    setToken("");
    setUser(null);
    setBalance(null);
    setBalanceError("");
    navigate("landing");
  };

  if (screen === "signin" || screen === "signup") {
    return (
      <AuthScreen
        mode={screen}
        onBack={() => navigate("landing")}
        onSwitch={() => navigate(screen === "signin" ? "signup" : "signin")}
        onVerifyEmail={(email) => {
          setPendingAuth(null);
          navigate("verify-email", { email, returnTo: "signin" });
        }}
        onForgotPassword={(email) => navigate("forgot-password", { email })}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  if (screen === "verify-email") {
    const query = new URLSearchParams(window.location.search);
    const email = pendingAuth?.user.email ?? query.get("email") ?? "";
    const returnToDashboard =
      query.get("returnTo") === "dashboard" && Boolean(user && token);

    return (
      <EmailVerificationScreen
        email={email}
        onBack={() => navigate(returnToDashboard ? "dashboard" : "signin")}
        onVerified={async () => {
          if (!pendingAuth) {
            if (!returnToDashboard || !user || !token) {
              navigate("signin");
              return;
            }

            const verifiedUser = await request<User>("/auth/me", {}, token).catch(
              () => ({
                ...user,
                isVerified: true,
                verificationLevel: "email_verified",
              }),
            );
            setUser(verifiedUser);
            await continueSignUp(token);
            return;
          }

          saveSession(pendingAuth.tokens);
          setToken(pendingAuth.tokens.accessToken);
          const verifiedUser = await request<User>(
            "/auth/me",
            {},
            pendingAuth.tokens.accessToken,
          ).catch(() => ({
            ...pendingAuth.user,
            isVerified: true,
            verificationLevel: "email_verified",
          }));
          setUser(verifiedUser);
          setPendingAuth(null);
          await continueSignUp(pendingAuth.tokens.accessToken);
        }}
      />
    );
  }

  if (screen === "forgot-password") {
    const email = new URLSearchParams(window.location.search).get("email") ?? "";

    return (
      <PasswordResetRequestScreen
        initialEmail={email}
        token={token || undefined}
        onBack={() => navigate(user ? "dashboard" : "signin")}
      />
    );
  }

  if (screen === "download") {
    return (
      <div className="site-shell">
        <SiteHeader
          menuOpen={menuOpen}
          onMenuToggle={() => setMenuOpen((open) => !open)}
          onNavigateHome={() => navigate("landing")}
          onStart={() => navigate("signin")}
          onDownload={() => navigate("download")}
        />
        <DownloadPage onStart={() => navigate("signin")} />
      </div>
    );
  }

  if (
    screen === "privacy" ||
    screen === "terms" ||
    screen === "delete-account" ||
    screen === "unsubscribe" ||
    screen === "contact"
  ) {
    return (
      <div className="site-shell">
        <SiteHeader
          menuOpen={menuOpen}
          onMenuToggle={() => setMenuOpen((open) => !open)}
          onNavigateHome={() => navigate("landing")}
          onStart={() => navigate("signin")}
          onDownload={() => navigate("download")}
        />
        {screen === "privacy" ? (
          <PrivacyPage />
        ) : screen === "terms" ? (
          <TermsPage />
        ) : screen === "unsubscribe" ? (
          <UnsubscribePage />
        ) : screen === "contact" ? (
          <ContactPage email={user?.email} name={user?.displayName} />
        ) : (
          <DeleteAccountPage />
        )}
      </div>
    );
  }

  if (screen === "design-system") {
    return <DesignSystemPage onNavigateHome={() => navigate("landing")} />;
  }

  if (screen === "reset-password") {
    const resetToken =
      new URLSearchParams(window.location.search).get("token") ?? "";

    return (
      <ResetPasswordScreen
        token={resetToken}
        onComplete={() => navigate("signin")}
      />
    );
  }

  if (needsUser && restoring) {
    return (
      <div className="ap ap-restoring">
        <BalanzLoader size={120} label="Restoring your session…" />
      </div>
    );
  }

  if (needsUser && unreachable && !user) {
    return (
      <div className="ap ap-restoring ap-unreachable">
        <h1 className="s-h2">Can't reach Balanz</h1>
        <p>Check your internet connection. You're still signed in.</p>
        <button type="button" className="s-btn s-btn-secondary" onClick={restore}>
          Try again
        </button>
      </div>
    );
  }

  if (screen === "verify-id" && user) {
    return (
      <VerifyIdScreen
        token={token}
        level={user.verificationLevel}
        onLevel={(level) => setUser((now) => now && { ...now, verificationLevel: level })}
        onLeave={() => navigate("dashboard")}
      />
    );
  }

  if (screen === "dashboard" && user) {
    return (
      <Dashboard
        user={user}
        token={token}
        route={dashboardRoute(path)}
        balance={balance}
        balanceError={balanceError}
        notice={notice}
        busy={busy}
        onNavigate={goToDashboard}
        onSignOut={signOut}
        onBalanceChange={changeBalance}
        onNotice={setNotice}
        onBusyChange={setBusy}
        onVerifyEmail={() =>
          navigate("verify-email", {
            email: user.email,
            returnTo: "dashboard",
          })
        }
        onVerifyId={() => navigate("verify-id")}
        onForgotPassword={() =>
          navigate("forgot-password", { email: user.email })
        }
      />
    );
  }

  return (
    <div className="site-shell">
      <SiteHeader
        menuOpen={menuOpen}
        onMenuToggle={() => setMenuOpen((open) => !open)}
        onNavigateHome={() => navigate("landing")}
        onStart={() => navigate("signin")}
        onDownload={() => navigate("download")}
      />
      <LandingPage
        onStart={() => navigate("signin")}
        onDownload={() => navigate("download")}
      />
    </div>
  );
}