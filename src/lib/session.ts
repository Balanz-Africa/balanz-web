import { ApiError, request } from "./api";
import type { User } from "../types/balanz";

/**
 * Keeps the web session across page refreshes.
 *
 * Tokens live in sessionStorage: they survive a refresh in the same tab but are
 * dropped when the tab closes, which is the safer default for a money app. The
 * user profile is never stored; it is re-read from /auth/me on restore.
 */
const KEY = "balanz.session";

export interface StoredTokens {
  accessToken: string;
  refreshToken: string;
}

export function saveSession(tokens: StoredTokens): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(tokens));
  } catch {
    // Storage can be unavailable (private mode, quota); the session just won't survive a refresh.
  }
}

export function loadSession(): StoredTokens | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredTokens>;
    if (typeof parsed.accessToken !== "string" || typeof parsed.refreshToken !== "string") {
      return null;
    }
    return { accessToken: parsed.accessToken, refreshToken: parsed.refreshToken };
  } catch {
    return null;
  }
}

export function clearSession(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}

/**
 * Turn stored tokens back into a signed-in user. Tries the access token first;
 * if the server rejects it (401), swaps the refresh token for new tokens and
 * tries once more. Returns null (and clears storage) when the session is gone,
 * e.g. signed out elsewhere, account deleted, or refresh token expired. Throws
 * when the server couldn't be reached: that must not sign anyone out.
 */
export async function restoreSession(
  stored: StoredTokens,
): Promise<{ user: User; tokens: StoredTokens } | null> {
  try {
    const user = await request<User>("/auth/me", {}, stored.accessToken);
    return { user, tokens: stored };
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401) {
      // Network or server trouble: keep the stored tokens so a later refresh can retry.
      throw error;
    }
  }

  try {
    const fresh = await request<{ accessToken: string; refreshToken?: string }>(
      "/auth/refresh",
      { method: "POST", body: JSON.stringify({ refreshToken: stored.refreshToken }) },
    );
    const tokens = {
      accessToken: fresh.accessToken,
      refreshToken: fresh.refreshToken ?? stored.refreshToken,
    };
    const user = await request<User>("/auth/me", {}, tokens.accessToken);
    saveSession(tokens);
    return { user, tokens };
  } catch (error) {
    if (!(error instanceof ApiError) || ![400, 401, 403, 404].includes(error.status)) throw error;
    clearSession();
    return null;
  }
}
