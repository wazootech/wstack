/** The GitHub searches that find what may be waiting on someone. */

/**
 * Without a scope the searches cover everything the `gh` account can see. GitHub
 * returns at most 1000 results per search, so issues and pull requests are
 * searched apart, newest activity first: truncation drops the stalest.
 */
export function buildSearches(who: string, scope?: string): string[] {
  const kind = scope?.includes("/") ? "repo" : "org";
  // GitHub's `org:` also matches the repositories of a personal account.
  const selector = scope === undefined ? [] : [`${kind}:${scope}`];
  return [
    `is:issue involves:${who}`,
    `is:pr involves:${who}`,
    `is:pr review-requested:${who}`,
  ].map((match) =>
    [...selector, "is:open archived:false", match, "sort:updated-desc"].join(
      " ",
    ),
  );
}
