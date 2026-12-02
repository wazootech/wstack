import { deepStrictEqual, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { classify } from "./classify.ts";
import { ME, mine, moves, review, reviewed } from "./test_builders.ts";
import type { Item } from "./types.ts";

const approved = (patch: Partial<Item>) =>
  mine({
    latestOpinionatedReviews: reviewed(review("bo", "APPROVED", 2)),
    ...patch,
  });

test("approved and mergeable with no checks is Merge", () => {
  deepStrictEqual(moves(approved({ statusCheckRollup: null })), ["Merge"]);
});

test("unknown mergeability is not Merge, even with no checks", () => {
  const item = approved({ statusCheckRollup: null, mergeable: "UNKNOWN" });
  deepStrictEqual(moves(item), []);
});

test("pending or expected checks are not Merge", () => {
  for (const state of ["PENDING", "EXPECTED"]) {
    deepStrictEqual(moves(approved({ statusCheckRollup: { state } })), []);
  }
});

test("an unapproved pull request with no checks is not Merge", () => {
  deepStrictEqual(moves(mine({ statusCheckRollup: null })), []);
});

test("one approval is not Merge where the branch requires more", () => {
  const item = approved({ reviewDecision: "REVIEW_REQUIRED" });
  deepStrictEqual(moves(item), []);
  deepStrictEqual(moves(approved({ reviewDecision: "APPROVED" })), ["Merge"]);
});

test("an author who cannot merge waits for a maintainer", () => {
  strictEqual(classify(approved({}), ME, false, false), null);
});

test("a pull request in a merge queue is not Merge", () => {
  deepStrictEqual(moves(approved({ isInMergeQueue: true })), []);
});
