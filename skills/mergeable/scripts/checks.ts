/** Checks for the rules that need more than one line. */
import type { Config, Facts, Outcome, Review, Trial } from "./types.ts";

/** Check is one rule's outcome and its detail. */
export type Check = [Outcome, string];

/**
 * login normalizes a GitHub login for comparison. GraphQL gives bots without
 * the `[bot]` suffix that REST adds.
 */
export const login = (name: string): string =>
  name.replace(/\[bot\]$/i, "").toLowerCase();

/** checks fails on any failing check run or status, and waits while one runs. */
export function checks(facts: Facts): Check {
  if (facts.checks.length === 0) return ["unknown", "no checks reported"];
  const failed = facts.checks.filter((c) => c.state === "fail");
  if (failed.length > 0) {
    return ["fail", `failing: ${failed.map((c) => c.name).join(", ")}`];
  }
  const pending = facts.checks.filter((c) => c.state === "pending");
  if (pending.length > 0) {
    return ["pending", `running: ${pending.map((c) => c.name).join(", ")}`];
  }
  return ["pass", `${facts.checks.length} passing`];
}

/** conflicts reads GitHub's own merge test. */
export function conflicts(facts: Facts): Check {
  if (facts.mergeable === "CONFLICTING")
    return ["fail", "GitHub reports conflicts"];
  if (facts.mergeable === "MERGEABLE") return ["pass", "no conflicts"];
  return ["unknown", "GitHub has not computed mergeability yet"];
}

/** withState lists the reviewers whose review has the given state. */
export function withState(reviews: Review[], state: string): string[] {
  return reviews.filter((r) => r.state === state).map((r) => r.login);
}

/**
 * requiredReviewers waits until each required login has reviewed the head
 * commit.
 */
export function requiredReviewers(facts: Facts, config: Config): Check {
  const missing: string[] = [];
  const stale: string[] = [];
  for (const wanted of config.requiredReviewers) {
    const review = facts.latest.find((r) => login(r.login) === login(wanted));
    if (review === undefined) missing.push(wanted);
    else if (review.commit !== facts.head) stale.push(wanted);
  }
  if (missing.length + stale.length === 0) return ["pass", "all reviewed head"];
  const parts = [
    missing.length > 0 ? `no review from ${missing.join(", ")}` : "",
    stale.length > 0 ? `older commit only: ${stale.join(", ")}` : "",
  ];
  return ["pending", parts.filter(Boolean).join("; ")];
}

/** protectedPaths fails when the pull request changes a protected path. */
export function protectedPaths(facts: Facts, config: Config): Check {
  const hit = facts.files.filter((f) =>
    config.protectedPaths.some((p) => f === p || f.startsWith(p)),
  );
  if (hit.length > 0) return ["fail", `changes ${hit.join(", ")}`];
  if (!facts.filesComplete) return ["unknown", "too many files to check all"];
  return ["pass", "no protected paths changed"];
}

/** trialMerge reports the trial merge, or that it was not run. */
export function trialMerge(trial: Trial | undefined): Check {
  if (trial === undefined) return ["unknown", "not run; pass --trial"];
  if (trial.conflicts.length > 0) {
    return ["fail", `conflicts in ${trial.conflicts.join(", ")}`];
  }
  return ["pass", "merges cleanly with the current base"];
}

/** commands reports the configured commands run on the trial merge. */
export function commands(trial: Trial | undefined): Check {
  if (trial === undefined || !trial.ran)
    return ["unknown", "not run; pass --run"];
  const failed = trial.commands.filter((c) => !c.ok).map((c) => c.command);
  if (failed.length > 0) return ["fail", `failed: ${failed.join(", ")}`];
  return ["pass", `${trial.commands.length} passed on the merge`];
}
