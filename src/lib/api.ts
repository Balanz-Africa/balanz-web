import { reportServerUnreachable } from "./monitoring";

export const API_URL =
  import.meta.env.VITE_API_URL ?? "http://localhost:4000/api/v1";

export class ApiError extends Error {
  public readonly status: number;
  public readonly code?: string;

  constructor(
    message: string,
    status: number,
    code?: string,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export async function request<T>(
  path: string,
  init: RequestInit = {},
  token?: string,
): Promise<T> {
  const pending = fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers ?? {}),
    },
  });
  // Only for loading and signing in: after a payment, "try again" would be the
  // wrong advice, since it may have gone through.
  const isSafeToRepeat = (init.method ?? "GET") === "GET" || path.startsWith("/auth/");
  const response = await (isSafeToRepeat
    ? pending.catch(() => {
        throw new ApiError("Couldn't reach Balanz. Check your connection and try again.", 0, "NETWORK_ERROR");
      })
    : pending);

  const body = await response.json().catch(() => {
    if (response.status >= 500) reportServerUnreachable(path, response.status);
    return {};
  });
  if (!response.ok || !body.success) {
    const code = body.error?.code;
    const message = body.error?.message ?? body.message ?? "Request failed";
    throw new ApiError(
      // The website has no page for checking an ID, so say where it is.
      code === "KYC_REQUIRED" ? `${message} You can do that in the Balanz app, under Profile.` : message,
      response.status,
      code,
    );
  }

  return body.data as T;
}
