import type { ReactNode } from "react";

// Local icon set for the marketing site: 24px grid, 1.75 stroke, round caps and
// joins to match the fully rounded buttons. Replaces Lucide on site pages.
const PATHS = {
  arrowRight: <path d="M5 12h14M13 6l6 6-6 6" />,
  menu: <path d="M4 8.5h16M4 15.5h16" />,
  close: <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />,
  chevronDown: <path d="M6.5 9.5 12 15l5.5-5.5" />,
  lock: (
    <>
      <rect x="4.5" y="10.5" width="15" height="10" rx="3.5" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 15v1.5" />
    </>
  ),
  faceScan: (
    <path d="M4 8.5V7a3 3 0 0 1 3-3h1.5M15.5 4H17a3 3 0 0 1 3 3v1.5M20 15.5V17a3 3 0 0 1-3 3h-1.5M8.5 20H7a3 3 0 0 1-3-3v-1.5M9 9.5v1.5M15 9.5v1.5M9.5 15a3.6 3.6 0 0 0 5 0" />
  ),
  mail: (
    <>
      <rect x="3.5" y="5.5" width="17" height="13" rx="3.5" />
      <path d="m4.5 8 7.5 5.5L19.5 8" />
    </>
  ),
  signal: <path d="M5 19v-2.5M10 19v-6M15 19V9.5M20 19V6" />,
  phone: (
    <path d="M6.5 4h2.2l1.8 4.4-2.2 1.4a10.5 10.5 0 0 0 5.9 5.9l1.4-2.2 4.4 1.8v2.2A2.5 2.5 0 0 1 17.5 20 13.5 13.5 0 0 1 4 6.5 2.5 2.5 0 0 1 6.5 4Z" />
  ),
  wallet: (
    <>
      <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5h10.5v3.5" />
      <path d="M4 7.5v9A2.5 2.5 0 0 0 6.5 19H19a1 1 0 0 0 1-1v-8.5a1 1 0 0 0-1-1H6.5A2.5 2.5 0 0 1 4 7.5Z" />
      <path d="M16 13.75h.01" />
    </>
  ),
  goal: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12 12h.01" />
    </>
  ),
  send: <path d="M20 4 10.5 13.5M20 4l-6 16-3.5-6.5L4 10l16-6Z" />,
  bank: <path d="M3.5 9.5 12 4l8.5 5.5M5.5 10v7.5M10 10v7.5M14 10v7.5M18.5 10v7.5M3.5 20h17" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  bell: <path d="M6.5 16v-4.5a5.5 5.5 0 0 1 11 0V16l1.5 2h-14l1.5-2ZM10 20.5a2.2 2.2 0 0 0 4 0" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  info: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5M12 8h.01" />
    </>
  ),
  chart: <path d="M4 19.5h16M7.5 15.5v-3M12 15.5v-7M16.5 15.5V10" />,
  device: (
    <>
      <rect x="6.5" y="3" width="11" height="18" rx="3.5" />
      <path d="M11 17.5h2" />
    </>
  ),
  download: <path d="M12 4v11M7 10.5l5 5 5-5M5 20h14" />,
  arrowDownLeft: <path d="M17 7 7 17M15.5 17H7V8.5" />,
  arrowUpRight: <path d="M7 17 17 7M8.5 7H17v8.5" />,
  // Added for the web app screens (sign-in, dashboard).
  arrowLeft: <path d="M19 12H5M11 6l-6 6 6 6" />,
  chevronRight: <path d="M9.5 6.5 15 12l-5.5 5.5" />,
  key: (
    <>
      <circle cx="8" cy="15" r="4" />
      <path d="m10.8 12.2 8.2-8.2M15.5 7.5l2.5 2.5M17.5 5.5 20 8" />
    </>
  ),
  copy: (
    <>
      <rect x="8.5" y="8.5" width="11.5" height="11.5" rx="3" />
      <path d="M15.5 8.5V7A2.5 2.5 0 0 0 13 4.5H7A2.5 2.5 0 0 0 4.5 7v6A2.5 2.5 0 0 0 7 15.5h1.5" />
    </>
  ),
  logOut: <path d="M14 4.5H7A2.5 2.5 0 0 0 4.5 7v10A2.5 2.5 0 0 0 7 19.5h7M10 12h10M16.5 8.5 20 12l-3.5 3.5" />,
  home: <path d="M4 10.5 12 4l8 6.5V18a2 2 0 0 1-2 2h-3.5v-5.5h-5V20H6a2 2 0 0 1-2-2v-7.5Z" />,
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6 18 18M6 18l1.4-1.4M16.6 7.4 18 6" />
    </>
  ),
  book: (
    <>
      <path d="M12 6.5C10 5 7.5 4.5 4 4.5v13c3.5 0 6 .5 8 2 2-1.5 4.5-2 8-2v-13c-3.5 0-6 .5-8 2Z" />
      <path d="M12 6.5v13" />
    </>
  ),
  tv: (
    <>
      <rect x="3.5" y="7.5" width="17" height="12" rx="3" />
      <path d="m8.5 3.5 3.5 4 3.5-4" />
    </>
  ),
  gift: (
    <>
      <rect x="4" y="8.5" width="16" height="4" rx="1.5" />
      <path d="M5.5 12.5V18A2.5 2.5 0 0 0 8 20.5h8a2.5 2.5 0 0 0 2.5-2.5v-5.5M12 8.5v12M12 8.5C10 8.5 7.5 8 7.5 6A2 2 0 0 1 9.5 4C11.5 4 12 6.5 12 8.5Zm0 0c2 0 4.5-.5 4.5-2.5a2 2 0 0 0-2-2C12.5 4 12 6.5 12 8.5Z" />
    </>
  ),
  undo: <path d="M8.5 5 4 9.5 8.5 14M4 9.5h9.5a5 5 0 0 1 0 10H9" />,
  receipt: <path d="M6 3.5h12v17l-3-2-3 2-3-2-3 2v-17ZM9.5 8.5h5M9.5 12.5h5" />,
  bolt: <path d="M13 3.5 5.5 13.5H12l-1 7 7.5-10H12l1-7Z" />,
  eye: (
    <>
      <path d="M3 12c2-4 5.2-6 9-6s7 2 9 6c-2 4-5.2 6-9 6s-7-2-9-6Z" />
      <circle cx="12" cy="12" r="2.75" />
    </>
  ),
  eyeOff: (
    <path d="M4 4l16 16M9.8 6.3A9.6 9.6 0 0 1 12 6c3.8 0 7 2 9 6a13 13 0 0 1-2.6 3.5M6.2 7.8A12.6 12.6 0 0 0 3 12c2 4 5.2 6 9 6 1.5 0 2.9-.3 4.1-.9M10.1 10.1a2.75 2.75 0 0 0 3.8 3.8" />
  ),
  user: (
    <>
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5 19.5a7 7 0 0 1 14 0" />
    </>
  ),
  trash: <path d="M5 7h14M10 4.5h4M7 7l.8 11.2A2 2 0 0 0 9.8 20h4.4a2 2 0 0 0 2-1.8L17 7" />,
  alert: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5v5M12 16h.01" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof PATHS;
export const ICON_NAMES = Object.keys(PATHS) as IconName[];

interface IconProps {
  name: IconName;
  size?: number;
  strokeWidth?: number;
  className?: string;
  label?: string;
}

export function Icon({ name, size = 20, strokeWidth = 1.75, className, label }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {PATHS[name]}
    </svg>
  );
}

/** Button arrow that slides 4px right on hover (see .s-btn-arrow). */
export function BtnArrow({ name = "arrowRight" }: { name?: IconName }) {
  return (
    <span className="s-btn-arrow" aria-hidden>
      <Icon name={name} size={18} strokeWidth={2} />
    </span>
  );
}
