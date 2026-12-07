/**
 * The admin console has no public URL. It loads only at /<secret>, where the
 * secret is an 18-character path segment whose SHA-256 is stored below; the
 * secret itself is not in the repo or the site bundle. Every other path,
 * /admin included, gets the normal public site.
 *
 * To change the secret, pick a new random segment of the same length and put
 * its hash here:
 *   node -e "console.log(require('crypto').createHash('sha256').update(process.argv[1]).digest('hex'))" <new-segment>
 */
const ADMIN_SEGMENT_SHA256 = "912d79732718058b56a6ddee9cda376cd1542047c451c60edeae8cb86f16af33";
const ADMIN_SEGMENT_LENGTH = 18;

/** The first path segment, if it could be the admin one (cheap, synchronous). */
export function adminCandidate(pathname: string): string | null {
  const segment = pathname.split("/")[1] ?? "";
  return segment.length === ADMIN_SEGMENT_LENGTH && /^[a-z0-9]+$/.test(segment) ? segment : null;
}

export async function isAdminSegment(segment: string): Promise<boolean> {
  if (!globalThis.crypto?.subtle) return false;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(segment));
  const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
  return hex === ADMIN_SEGMENT_SHA256;
}

/** Keep the page out of search results and the secret path out of Referer headers. */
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
