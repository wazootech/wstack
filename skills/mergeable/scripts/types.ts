/** Shared types for the mergeable collector. */

/** Level is how a rule failure counts toward the verdict. */
export type Level = "block" | "caveat" | "off";

/** RULES lists every rule the collector checks, by id. */
export const RULES = [
  "draft",
  "checks",
  "conflicts",
  "changesRequested",
  "approvals",
  "requiredReviewers",
  "unresolvedThreads",
  "labels",
  "size",
  "requiredBodyText",
  "protectedPaths",
  "trialMerge",
  "commands",
] as const;

/** RuleId is the id of one rule in RULES. */
export type RuleId = (typeof RULES)[number];

/**
 * Config is a repository's rules, from `.github/mergeable.json` on the base
 * branch.
 */
export interface Config {
  /** Approving reviews needed, counting each reviewer's latest opinion. */
  minApprovals: number;
  /** Logins (people or bots) that must have reviewed the head commit. */
  requiredReviewers: string[];
  /** Labels that block a merge, compared without case. */
  blockingLabels: string[];
  /** Added plus deleted lines above which the size rule fails; null: none. */
  maxChangedLines: number | null;
  /** Text the description must contain, such as a template heading. */
  requiredBodyText: string[];
  /** Path prefixes whose change needs a person's look. */
  protectedPaths: string[];
  /** Commands to run on the trial merge, in order, from the repo root. */
  commands: string[];
  /** Per-rule level, overriding the defaults. */
  levels: Record<RuleId, Level>;
}

/**
 * Review is one review: its author's login, state, and the commit it
 * reviewed.
 */
export interface Review {
  login: string;
  state: string;
  commit: string;
}

/** Check is one check run or commit status, reduced to its outcome. */
export interface Check {
  name: string;
  state: "pass" | "fail" | "pending";
}

/** Facts is what the collector read from GitHub about one pull request. */
export interface Facts {
  repo: string;
  number: number;
  draft: boolean;
  /** Head commit id; the verdict applies to this commit only. */
  head: string;
  base: string;
  /** GitHub's own merge test: MERGEABLE, CONFLICTING or UNKNOWN. */
  mergeable: string;
  labels: string[];
  changedLines: number;
  body: string;
  author: string;
  /** The author is an owner, member or collaborator of the repository. */
  trusted: boolean;
  files: string[];
  /** False when the pull request has more files than were read. */
  filesComplete: boolean;
  /** Each reviewer's latest approval or change request. */
  opinions: Review[];
  /** Each reviewer's latest review of any kind, comments included. */
  latest: Review[];
  unresolvedThreads: number;
  checks: Check[];
}

/** Trial is the result of the optional trial merge with the base branch. */
export interface Trial {
  conflicts: string[];
  /** Each command's outcome; empty when commands were not run. */
  commands: { command: string; ok: boolean; tail: string }[];
  ran: boolean;
}

/** Outcome is how one rule came out. */
export type Outcome = "pass" | "fail" | "pending" | "unknown";

/** RuleResult is one rule's level, outcome and detail. */
export interface RuleResult {
  rule: RuleId;
  level: Level;
  outcome: Outcome;
  detail: string;
}

/** Verdict is the answer to "can it merge now?". */
export type Verdict = "ready" | "ready-with-caveats" | "waiting" | "not-ready";
