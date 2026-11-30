import { strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { searchAll } from "./gh.ts";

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
  const result = await searchAll("q", 20, pages(2));
  strictEqual(result.items.length, 2);
  strictEqual(result.truncated, false);
});

test("GitHub ending a search before the last match is truncation", async () => {
  strictEqual((await searchAll("q", 20, pages(3))).truncated, true);
});

test("stopping at the page limit is truncation", async () => {
  strictEqual((await searchAll("q", 1, pages(2))).truncated, true);
});
