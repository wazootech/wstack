import { deepStrictEqual, throws } from "node:assert/strict";
import { test } from "node:test";
import { parseArgs } from "./args.ts";

test("no arguments means my own court with no scope", () => {
  deepStrictEqual(parseArgs([]), { user: undefined, scope: undefined });
});

test("--user picks another court, in either argument order", () => {
  const expected = { user: "octocat", scope: "octo-org/widgets" };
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
