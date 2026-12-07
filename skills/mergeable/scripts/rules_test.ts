import { deepStrictEqual, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { defaults } from "./config.ts";
import { evaluate, verdict } from "./rules.ts";
import type { Config, Facts, RuleId, RuleResult, Trial } from "./types.ts";

function facts(over: Partial<Facts> = {}): Facts {
  return {
    repo: "octo/widgets",
    number: 1,
    draft: false,
    head: "abc",
    base: "main",
    mergeable: "MERGEABLE",
    labels: [],
    changedLines: 10,
    body: "## Summary",
    author: "octocat",
    trusted: true,
    files: ["src/a.ts"],
    filesComplete: true,
    opinions: [],
    latest: [],
    unresolvedThreads: 0,
    checks: [{ name: "ci", state: "pass" }],
    ...over,
  };
}

const clean: Trial = { conflicts: [], commands: [], ran: false };

function config(over: Partial<Config> = {}): Config {
  return { ...defaults(), ...over };
}

const find = (results: RuleResult[], rule: RuleId): RuleResult | undefined =>
  results.find((r) => r.rule === rule);

test("a clean pull request with a trial merge is ready", () => {
  strictEqual(verdict(evaluate(facts(), config(), clean)), "ready");
});

test("with no commands configured, the commands rule is left out", () => {
  strictEqual(find(evaluate(facts(), config(), clean), "commands"), undefined);
});

test("without a trial merge the verdict waits", () => {
  const results = evaluate(facts(), config());
  strictEqual(find(results, "trialMerge")?.outcome, "unknown");
  strictEqual(verdict(results), "waiting");
});

test("a failing check blocks; a running one waits", () => {
  const failing = facts({ checks: [{ name: "ci", state: "fail" }] });
  strictEqual(verdict(evaluate(failing, config(), clean)), "not-ready");
  const running = facts({ checks: [{ name: "ci", state: "pending" }] });
  strictEqual(verdict(evaluate(running, config(), clean)), "waiting");
});

test("a failed blocker outranks one still waiting", () => {
  const f = facts({ draft: true, checks: [{ name: "ci", state: "pending" }] });
  strictEqual(verdict(evaluate(f, config(), clean)), "not-ready");
});

test("a required bot must have reviewed the head commit", () => {
  const c = config({ requiredReviewers: ["greptile-apps[bot]"] });
  const old = facts({
    latest: [{ login: "greptile-apps", state: "COMMENTED", commit: "old" }],
  });
  strictEqual(
    find(evaluate(old, c, clean), "requiredReviewers")?.outcome,
    "pending",
  );
  const fresh = facts({
    latest: [{ login: "greptile-apps", state: "COMMENTED", commit: "abc" }],
  });
  strictEqual(verdict(evaluate(fresh, c, clean)), "ready");
});

test("changes requested block, and approvals count toward the minimum", () => {
  const asked = facts({
    opinions: [{ login: "a", state: "CHANGES_REQUESTED", commit: "abc" }],
  });
  strictEqual(verdict(evaluate(asked, config(), clean)), "not-ready");
  const c = config({ minApprovals: 1 });
  strictEqual(verdict(evaluate(facts(), c, clean)), "not-ready");
  const approved = facts({
    opinions: [{ login: "a", state: "APPROVED", commit: "x" }],
  });
  strictEqual(verdict(evaluate(approved, c, clean)), "ready");
});

test("size, body text and protected paths are caveats by default", () => {
  const f = facts({ changedLines: 900, files: [".github/workflows/ci.yml"] });
  const c = config({ requiredBodyText: ["**Merging this:**"] });
  const results = evaluate(f, c, clean);
  strictEqual(verdict(results), "ready-with-caveats");
  deepStrictEqual(
    results.filter((r) => r.outcome === "fail").map((r) => r.rule),
    ["size", "requiredBodyText", "protectedPaths"],
  );
});

test("levels can raise a caveat to a blocker or turn a rule off", () => {
  const big = facts({ changedLines: 900 });
  const c = config();
  c.levels.size = "block";
  strictEqual(verdict(evaluate(big, c, clean)), "not-ready");
  c.levels.size = "off";
  strictEqual(find(evaluate(big, c, clean), "size"), undefined);
});

test("blocking labels match without case", () => {
  const f = facts({ labels: ["WIP"] });
  strictEqual(find(evaluate(f, config(), clean), "labels")?.outcome, "fail");
});

test("trial conflicts and failed commands block", () => {
  const c = { ...defaults(), commands: ["bun test"] };
  const conflicted: Trial = { conflicts: ["a.ts"], commands: [], ran: false };
  strictEqual(verdict(evaluate(facts(), c, conflicted)), "not-ready");
  const failed: Trial = {
    conflicts: [],
    commands: [{ command: "bun test", ok: false, tail: "1 fail" }],
    ran: true,
  };
  strictEqual(find(evaluate(facts(), c, failed), "commands")?.outcome, "fail");
  const notRun = evaluate(facts(), c, clean);
  strictEqual(find(notRun, "commands")?.outcome, "unknown");
  strictEqual(verdict(notRun), "waiting");
});
