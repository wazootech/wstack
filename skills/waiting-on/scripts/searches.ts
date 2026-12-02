/** The GitHub searches that find what may be waiting on someone. */
import { ghGraphql } from "./gh.ts";
import { SEARCH_QUERY } from "./query.ts";
import { retrying } from "./retry.ts";
import type { Item, SearchPage } from "./types.ts";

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

interface SearchError {
  type?: string;
  path?: (string | number)[];
  message: string;
}

export interface SearchResult {
  items: Item[];
  pages: number;
  truncated: boolean;
  /** Why GitHub withheld a result, once per withheld result. */
  withheld: string[];
}

/**
 * Results GitHub refused to show in full, by position. One organization behind
 * single sign-on must not fail a search across all the others. An item missing
 * a field is withheld too: no checks and unreadable checks look the same.
 */
function refusals(errors: SearchError[]): Map<number, string> {
  const refused = new Map<number, string>();
  const fatal: string[] = [];
  for (const { type, path, message } of errors) {
    const at = path?.[1] === "nodes" ? path[2] : undefined;
    if (type === "FORBIDDEN" && typeof at === "number") {
      refused.set(at, message);
    } else {
      fatal.push(message);
    }
  }
  if (fatal.length > 0) {
    throw new Error(`GitHub GraphQL error: ${fatal.join("; ")}`);
  }
  return refused;
}

// Items per page, smaller after each failure. A cursor works with any size.
const PAGE_SIZES = [50, 25, 10, 5];

export async function searchAll(
  search: string,
  // GitHub returns no more than this.
  maxResults = 1000,
  request: (args: string[], query: string) => Promise<string> = ghGraphql,
): Promise<SearchResult> {
  const items: Item[] = [];
  const withheld: string[] = [];
  let after: string | null = null;
  let pages = 0;
  let returned = 0;
  while (returned < maxResults) {
    const cursor: string[] =
      after === null ? ["-F", "after=null"] : ["-f", `after=${after}`];
    const args = ["-f", `search=${search}`, ...cursor];
    const text = await retrying((failures) =>
      request([...args, "-F", `first=${PAGE_SIZES[failures]}`], SEARCH_QUERY),
    );
    const result = JSON.parse(text) as {
      data?: { search: SearchPage };
      errors?: SearchError[];
    };
    const refused = refusals(result.errors ?? []);
    if (!result.data) throw new Error("GitHub GraphQL returned no data");
    const page = result.data.search;
    withheld.push(...refused.values());
    page.nodes.forEach((node, at) => {
      if (node !== null && !refused.has(at)) items.push(node);
    });
    pages++;
    returned += page.nodes.length;
    // Past 1000 results GitHub reports no next page, so compare with the count.
    if (!page.pageInfo.hasNextPage) {
      const truncated = page.issueCount > returned;
      return { items, pages, truncated, withheld };
    }
    after = page.pageInfo.endCursor;
    if (after === null) break;
  }
  return { items, pages, truncated: true, withheld };
}
