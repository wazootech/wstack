/** Content filters: what a message says, whoever sent it. */
import type { Item, Thumbs } from "./types.ts";

// Filters read message content, not account names: an agent can post a real ask
// and a human can post a CI status line. Short automated chatter is noise;
// longer text, and any ask, is left for the classifier.
const NOISE_MAX_CHARS = 240;
const NOISE =
  /\b(ci|all checks|checks (passed|failed)|build (passed|failed)|deploy(ed|ment)?|preview|dependabot|renovate|bump \S+ from \S+ to \S+)\b/i;
const ASK =
  /\b(please|can you|could you|would you|need you|needs? your|waiting on you|waiting on your|your call|let me know|take a look|re-review|re-check|ready for|addressed your|any progress|any update|thoughts|how exactly|should we|assign this to you)\b/i;

/** What the writer said: no code, quoted lines, hidden comments, or links. */
const prose = (text: string) =>
  text
    .replace(/<!--[\s\S]*?(-->|$)/g, " ")
    .replace(/```[\s\S]*?(```|$)/g, " ")
    .replace(/`[^`\n]*`/g, " ")
    .replace(/^[ \t]*>.*$/gm, " ")
    .replace(/https?:\/\/\S+/g, " ");

/** Short automated chatter. A message that asks for something never is. */
export function isNoise(body: string, user: string): boolean {
  const text = body.trim();
  if (text.length === 0) return true;
  if (needsReply(text, user)) return false;
  return text.length < NOISE_MAX_CHARS && NOISE.test(text);
}

/**
 * An at-mention of exactly this login, in any casing. A longer login
 * (`user-x`), a team (`user/team`), and an email address do not count.
 */
export function mentions(text: string, user: string): boolean {
  // Logins are letters, digits, and hyphens; `[bot]` suffixes need escaping.
  const login = user.replace(/[[\]]/g, "\\$&");
  const mention = new RegExp(`(?<![\\w@/.-])@${login}(?![\\w/[-])`, "i");
  return mention.test(prose(text));
}

export function needsReply(body: string, user: string): boolean {
  const text = prose(body);
  // Question marks in Latin, full-width, and Arabic form.
  return /[?？؟]/.test(text) || ASK.test(text) || mentions(body, user);
}

/** A thumbs-up from the user on a message acknowledges that message only. */
export function acknowledged(thumbs: Thumbs | undefined, user: string) {
  return (thumbs?.nodes ?? []).some((r) => r.user?.login === user);
}

/** Direct requests only. Team membership comes from the search results. */
export function requestedBy(item: Item, user: string): boolean {
  return (item.reviewRequests?.nodes ?? []).some(
    (r) => r.requestedReviewer?.login === user,
  );
}
