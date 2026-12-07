/**
 * The admin console has no URL of its own: /admin and every other path get
 * the public site. The only way in is a hidden trigger, tapping the © in the
 * site footer 5 times within 3 seconds (see SiteFooter), which loads the
 * console in place (main.tsx).
 */

/** While the console is open: no indexing, no Referer to other sites, a plain tab title. */
export function hideAdminPage(): void {
  for (const [name, content] of [
    ["robots", "noindex, nofollow"],
    ["referrer", "no-referrer"],
  ]) {
    const meta = document.createElement("meta");
    meta.name = name;
    meta.content = content;
    document.head.prepend(meta);
  }
  document.title = "Balanz";
}

/** Event the hidden footer trigger fires; main.tsx swaps the page for the console. */
export const OPEN_CONSOLE_EVENT = "balanz:open";

const TAPS_NEEDED = 5;
const TAP_WINDOW_MS = 3000;

/** Click handler for the hidden trigger: N taps inside the window opens the console. */
export function makeSecretTap(): () => void {
  let taps: number[] = [];
  return () => {
    const now = Date.now();
    taps = [...taps.filter((t) => now - t < TAP_WINDOW_MS), now];
    if (taps.length >= TAPS_NEEDED) {
      taps = [];
      window.dispatchEvent(new Event(OPEN_CONSOLE_EVENT));
    }
  };
}
