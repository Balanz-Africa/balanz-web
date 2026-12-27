import type { Screen } from "../types/balanz";

const screenPaths: Record<Screen, string> = {
  landing: "/",
  download: "/download",
  signin: "/signin",
  signup: "/signup",
  "verify-email": "/verify-email",
  "verify-id": "/verify-id",
  "forgot-password": "/forgot-password",
  "reset-password": "/reset-password",
  dashboard: "/dashboard",
  privacy: "/privacy",
  terms: "/terms",
  "delete-account": "/delete-account",
  unsubscribe: "/unsubscribe",
  contact: "/contact",
  "design-system": "/design-system",
};

export function pathForScreen(screen: Screen) {
  return screenPaths[screen];
}

// ── Dashboard sub-pages: /dashboard[/<section>[/<sub>]] ─────────────────────
export type DashSection = "home" | "accounts" | "wallet" | "pay" | "savings" | "settings";

const DASH_SECTIONS: DashSection[] = ["home", "accounts", "wallet", "pay", "savings", "settings"];

export interface DashRoute {
  section: DashSection;
  sub?: string;
}

/** Read the dashboard section from a path. Unknown sections fall back to home. */
export function dashboardRoute(pathname: string): DashRoute {
  const parts = pathname.replace(/\/+$/, "").split("/").filter(Boolean); // ["dashboard", section?, sub?]
  const section = (parts[1] ?? "home") as DashSection;
  if (!DASH_SECTIONS.includes(section)) return { section: "home" };
  return { section, sub: parts[2] };
}

export function pathForDashboard(section: DashSection, sub?: string): string {
  if (section === "home") return "/dashboard";
  return `/dashboard/${section}${sub ? `/${sub}` : ""}`;
}

export function screenFromPath(pathname: string): Screen {
  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) return "dashboard";
  switch (pathname) {
    case "/download":
      return "download";
    case "/signin":
      return "signin";
    case "/signup":
      return "signup";
    case "/verify-email":
      return "verify-email";
    case "/verify-id":
      return "verify-id";
    case "/forgot-password":
      return "forgot-password";
    case "/reset-password":
      return "reset-password";
    case "/dashboard":
      return "dashboard";
    case "/privacy":
      return "privacy";
    case "/terms":
      return "terms";
    case "/delete-account":
      return "delete-account";
    case "/unsubscribe":
      return "unsubscribe";
    case "/contact":
      return "contact";
    case "/design-system":
      return "design-system";
    default:
      return "landing";
  }
}
