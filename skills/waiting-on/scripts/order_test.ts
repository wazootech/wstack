import { deepStrictEqual } from "node:assert/strict";
import { test } from "node:test";
import { byPriority } from "./order.ts";
import type { Ball, Move } from "./types.ts";

const NOW = Date.parse("2026-12-01");

function ball(key: string, since: string, ...moves: Move[]): Ball {
  return {
    key,
    kind: "issue",
    move: moves[0],
    secondary: moves.slice(1),
    title: key,
    url: "",
    repo: "octo-org/widgets",
    number: 1,
    who: "someone",
    since,
    evidence: "",
  };
}

test("merges lead, then people waiting, then fixes, then assignments", () => {
  const sorted = [
    ball("oldest-assignment", "2026-07-01", "Assigned"),
    ball("old-fix", "2026-08-01", "Fix"),
    ball("new-reply", "2026-11-20", "Reply"),
    ball("fix-with-reply", "2026-11-10", "Fix", "Reply"),
    ball("re-review", "2026-11-15", "Review"),
    ball("merge", "2026-11-25", "Merge", "Assigned"),
    ball("assigned-fix", "2026-09-01", "Fix", "Assigned"),
  ].sort(byPriority(NOW));
  deepStrictEqual(
    sorted.map((b) => b.key),
    [
      "merge",
      "fix-with-reply",
      "re-review",
      "new-reply",
      "old-fix",
      "assigned-fix",
      "oldest-assignment",
    ],
  );
});

test("what has waited over a year comes after all but assignments", () => {
  const sorted = [
    ball("assignment", "2021-01-01", "Assigned"),
    ball("ancient-merge", "2021-01-01", "Merge"),
    ball("old-fix", "2026-08-01", "Fix"),
  ].sort(byPriority(NOW));
  deepStrictEqual(
    sorted.map((b) => b.key),
    ["old-fix", "ancient-merge", "assignment"],
  );
});
