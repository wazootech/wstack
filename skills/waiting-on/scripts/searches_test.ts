import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import { buildSearches } from "./searches.ts";

test("without a scope, no owner or repository limits the search", () => {
  deepStrictEqual(buildSearches("mona"), [
    "is:open archived:false is:issue involves:mona sort:updated-desc",
    "is:open archived:false is:pr involves:mona sort:updated-desc",
    "is:open archived:false is:pr review-requested:mona sort:updated-desc",
  ]);
});

test("an owner or a repository limits every search", () => {
  ok(
    buildSearches("mona", "octo-org").every((s) =>
      s.startsWith("org:octo-org is:open "),
    ),
  );
  ok(
    buildSearches("mona", "octo-org/widgets").every((s) =>
      s.startsWith("repo:octo-org/widgets is:open "),
    ),
  );
});
