import { deepStrictEqual, rejects, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { searchAll } from "./searches.ts";

// Two pages of one item each, after which GitHub says there is no more.
function pages(matched: number) {
  let page = 0;
  return async () => {
    page++;
    const pageInfo = { hasNextPage: page < 2, endCursor: `c${page}` };
    const search = { issueCount: matched, nodes: [{}], pageInfo };
    return JSON.stringify({ data: { search } });
  };
}

test("a search that returns every match is complete", async () => {
  const result = await searchAll("q", 1000, pages(2));
  strictEqual(result.items.length, 2);
  strictEqual(result.truncated, false);
});

test("GitHub ending a search before the last match is truncation", async () => {
  strictEqual((await searchAll("q", 1000, pages(3))).truncated, true);
});

test("stopping at the result limit is truncation", async () => {
  strictEqual((await searchAll("q", 1, pages(2))).truncated, true);
});

// One page of two results, with errors beside them.
const partial = (nodes: unknown[], ...errors: unknown[]) => {
  const pageInfo = { hasNextPage: false, endCursor: null };
  const search = { issueCount: nodes.length, nodes, pageInfo };
  return async () => JSON.stringify({ data: { search }, errors });
};
const refusal = (...path: (string | number)[]) => ({
  type: "FORBIDDEN",
  path: ["search", "nodes", ...path],
  message: "Resource protected by organization SAML enforcement.",
});

test("a result behind single sign-on does not fail the others", async () => {
  const result = await searchAll("q", 1000, partial([null, {}], refusal(0)));
  strictEqual(result.items.length, 1);
  strictEqual(result.truncated, false);
  deepStrictEqual(result.withheld, [refusal(0).message]);
});

test("an item with an unreadable field is withheld, not guessed at", async () => {
  const errors = [refusal(1, "statusCheckRollup"), refusal(1, "mergeable")];
  const result = await searchAll("q", 1000, partial([{}, {}], ...errors));
  strictEqual(result.items.length, 1);
  strictEqual(result.withheld.length, 1);
});

test("any other GraphQL error still fails the search", async () => {
  const error = { type: "RATE_LIMITED", message: "slow down" };
  await rejects(searchAll("q", 1000, partial([{}], error)), /slow down/);
});

test("a page too heavy for GitHub is asked for again, smaller", async () => {
  const sizes: string[] = [];
  const answer = partial([{}]);
  const result = await searchAll("q", 1000, async (args) => {
    sizes.push(args.at(-1) ?? "");
    if (sizes.length === 1) throw new Error("gh: HTTP 502");
    return answer();
  });
  strictEqual(result.items.length, 1);
  deepStrictEqual(sizes, ["first=50", "first=25"]);
});
