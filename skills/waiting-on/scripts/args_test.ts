import { deepStrictEqual, strictEqual, throws } from "node:assert/strict";
import { test } from "node:test";
import { parseArgs } from "./args.ts";

test("no arguments means my own court with no scope", () => {
  deepStrictEqual(parseArgs([]), {
    user: undefined,
    scope: undefined,
    all: false,
  });
});

test("--user picks another court, in either argument order", () => {
  const expected = { user: "octocat", scope: "octo-org/widgets", all: false };
  deepStrictEqual(
    parseArgs(["--user", "@octocat", "octo-org/widgets"]),
    expected,
  );
  deepStrictEqual(
    parseArgs(["octo-org/widgets", "--user", "octocat"]),
    expected,
  );
});

test("bad arguments fail instead of widening the search", () => {
  throws(() => parseArgs(["--user"]));
  throws(() => parseArgs(["--user", "two words"]));
  throws(() => parseArgs(["--usr", "octocat"]));
  throws(() => parseArgs(["octocat", "octo-org"]));
});

test("an enterprise-managed login is a login", () => {
  strictEqual(parseArgs(["--user", "mona_acme"]).user, "mona_acme");
});

test("a scope that is not an owner or owner/repo is refused", () => {
  for (const scope of ["https://github.com/a/b", "a/b/pulls", "a/", "a b"]) {
    throws(() => parseArgs([scope]), /owner/);
  }
  strictEqual(parseArgs(["octo-org/.github"]).scope, "octo-org/.github");
});

test("--all is accepted anywhere", () => {
  const expected = { user: undefined, scope: "octo-org", all: true };
  deepStrictEqual(parseArgs(["--all", "octo-org"]), expected);
  deepStrictEqual(parseArgs(["octo-org", "--all"]), expected);
});
