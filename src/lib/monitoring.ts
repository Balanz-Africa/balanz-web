/**
 * Crash reporting (Sentry). Off unless VITE_SENTRY_DSN is set at build time.
 *
 * Errors only. No session replay: it would record people's balances. Cookies,
 * headers, bodies and IPs are off, and query strings are removed from every
 * address because ours can hold an email or a password-reset token.
 */
import {
  captureException,
  init,
  type Breadcrumb,
  type ErrorEvent,
  type ExhaustiveDataCollection,
} from "@sentry/react";

const withoutQuery = (url: string) => url.split(/[?#]/)[0];

const MASKS: [RegExp, string][] = [
  [/eyJ[\w-]+\.[\w-]+\.[\w-]+/g, "***TOKEN***"],
  [/[\w.%+-]+@[\w.-]+\.[a-z]{2,}/gi, "***EMAIL***"],
  [/\+?\b\d{10,16}\b/g, "***NUMBER***"],
  [/(https?:\/\/[^\s?#"')]+)[?#][^\s"')]*/g, "$1"],
];

const mask = (text: string) =>
  MASKS.reduce((out, [pattern, to]) => out.replace(pattern, to), text);

function cleanBreadcrumb(crumb: Breadcrumb): Breadcrumb {
  const data = crumb.data && { ...crumb.data };
  for (const key of ["url", "from", "to"]) {
    if (typeof data?.[key] === "string") data[key] = withoutQuery(data[key]);
  }
  return { ...crumb, data, message: crumb.message && mask(crumb.message) };
}

function cleanEvent(event: ErrorEvent): ErrorEvent {
  event.request = event.request?.url
    ? { url: withoutQuery(event.request.url) }
    : undefined;
  event.message = event.message && mask(event.message);
  event.exception?.values?.forEach((ex) => {
    ex.value = ex.value && mask(ex.value);
  });
  return event;
}

export function startMonitoring(): void {
  const dsn = import.meta.env.VITE_SENTRY_DSN;
  if (!dsn) return;
  init({
    dsn,
    environment: import.meta.env.MODE,
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: { request: false, response: false },
      httpBodies: [],
      urlQueryParams: false,
      graphQL: { document: false, variables: false },
      genAI: { inputs: false, outputs: false },
      mcp: { inputs: false, outputs: false },
      databaseQueryData: false,
      queues: false,
      stackFrameVariables: false,
      frameContextLines: 5,
    } satisfies ExhaustiveDataCollection,
    // Faults from browser add-ons, not from our code.
    denyUrls: [/^(chrome|moz|safari-web)-extension:/],
    beforeSend: cleanEvent,
    beforeBreadcrumb: (crumb) =>
      crumb.category === "console" ? null : cleanBreadcrumb(crumb),
  });
}

/**
 * The server answered with an error page that isn't ours (no JSON): the app was
 * down, restarting or timing out. The server can't report this one itself.
 */
export function reportServerUnreachable(path: string, status: number): void {
  captureException(new Error(`Server gave no answer (${status})`), {
    tags: { status, path: withoutQuery(path) },
  });
}
