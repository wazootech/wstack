import { strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { toCheck, toFacts } from "./facts.ts";

test("check runs and statuses reduce to pass, fail or pending", () => {
  const run = (status: string, conclusion: string | null) =>
    toCheck({ __typename: "CheckRun", name: "ci", status, conclusion }).state;
  strictEqual(run("COMPLETED", "SUCCESS"), "pass");
  strictEqual(run("COMPLETED", "SKIPPED"), "pass");
  strictEqual(run("COMPLETED", "FAILURE"), "fail");
  strictEqual(run("COMPLETED", "CANCELLED"), "fail");
  strictEqual(run("IN_PROGRESS", null), "pending");
  const status = (state: string) =>
    toCheck({ __typename: "StatusContext", context: "ci", state }).state;
  strictEqual(status("SUCCESS"), "pass");
  strictEqual(status("PENDING"), "pending");
  strictEqual(status("ERROR"), "fail");
});

test("a pull request reads into facts", () => {
  const f = toFacts("o/r", 3, {
    isDraft: false,
    headRefOid: "abc",
    baseRefName: "main",
    mergeable: "MERGEABLE",
    additions: 5,
    deletions: 2,
    body: null,
    authorAssociation: "CONTRIBUTOR",
    author: null,
    labels: { nodes: [{ name: "wip" }] },
    files: { totalCount: 101, nodes: [{ path: "a.ts" }] },
    latestOpinionatedReviews: { nodes: [] },
    latestReviews: {
      nodes: [{ author: { login: "bot" }, state: "COMMENTED", commit: null }],
    },
    reviewThreads: { nodes: [{ isResolved: false }, { isResolved: true }] },
    commits: { nodes: [{ commit: { statusCheckRollup: null } }] },
  });
  strictEqual(f.changedLines, 7);
  strictEqual(f.body, "");
  strictEqual(f.author, "ghost");
  strictEqual(f.trusted, false);
  strictEqual(f.filesComplete, false);
  strictEqual(f.latest[0].commit, "");
  strictEqual(f.unresolvedThreads, 1);
  strictEqual(f.checks.length, 0);
});
