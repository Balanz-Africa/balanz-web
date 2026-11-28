import type { Screen } from "../types/balanz";

const screenPaths: Record<Screen, string> = {
  landing: "/",
  download: "/download",
  signin: "/signin",
  signup: "/signup",
  "verify-email": "/verify-email",
  "forgot-password": "/forgot-password",
  "reset-password": "/reset-password",
  dashboard: "/dashboard",
  privacy: "/privacy",
  terms: "/terms",
  "delete-account": "/delete-account",
  "design-system": "/design-system",
};

export function pathForScreen(screen: Screen) {
  return screenPaths[screen];
}

export function screenFromPath(pathname: string): Screen {
  switch (pathname) {
    case "/download":
      return "download";
    case "/signin":
      return "signin";
    case "/signup":
      return "signup";
    case "/verify-email":
      return "verify-email";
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
    case "/design-system":
      return "design-system";
    default:
      return "landing";
  }
}
