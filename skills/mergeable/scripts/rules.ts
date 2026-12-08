/** Pure rule checks: facts and config in, one result per rule out. */
import {
  checks,
  commands,
  conflicts,
  protectedPaths,
  requiredReviewers,
  trialMerge,
  withState,
} from "./checks.ts";
import type { Check } from "./checks.ts";
import type {
  Config,
  Facts,
  RuleId,
  RuleResult,
  Trial,
  Verdict,
} from "./types.ts";

function check(rule: RuleId, f: Facts, c: Config, t?: Trial): Check {
  switch (rule) {
    case "draft":
      return f.draft ? ["fail", "draft"] : ["pass", "not a draft"];
    case "checks":
      return checks(f);
    case "conflicts":
      return conflicts(f);
    case "changesRequested": {
      const by = withState(f.opinions, "CHANGES_REQUESTED");
      return by.length > 0
        ? ["fail", `requested by ${by.join(", ")}`]
        : ["pass", "none"];
    }
    case "approvals": {
      const n = withState(f.opinions, "APPROVED").length;
      return [
        n >= c.minApprovals ? "pass" : "fail",
        `${n} of ${c.minApprovals}`,
      ];
    }
    case "requiredReviewers":
      return requiredReviewers(f, c);
    case "unresolvedThreads":
      return f.unresolvedThreads > 0
        ? ["fail", `${f.unresolvedThreads} unresolved`]
        : ["pass", "none unresolved"];
    case "labels": {
      const block = c.blockingLabels.map((l) => l.toLowerCase());
      const hit = f.labels.filter((l) => block.includes(l.toLowerCase()));
      return hit.length > 0
        ? ["fail", `labeled ${hit.join(", ")}`]
        : ["pass", "none"];
    }
    case "size":
      return c.maxChangedLines === null || f.changedLines <= c.maxChangedLines
        ? ["pass", `${f.changedLines} lines changed`]
        : [
            "fail",
            `${f.changedLines} lines changed, over ${c.maxChangedLines}`,
          ];
    case "requiredBodyText": {
      const gone = c.requiredBodyText.filter((t) => !f.body.includes(t));
      return gone.length > 0
        ? ["fail", `missing: ${gone.join(", ")}`]
        : ["pass", "present"];
    }
    case "protectedPaths":
      return protectedPaths(f, c);
    case "trialMerge":
      return trialMerge(t);
    case "commands":
      return commands(t);
  }
}

/** evaluate returns one result per rule that is not turned off. */
export function evaluate(f: Facts, c: Config, t?: Trial): RuleResult[] {
  return (
    (Object.keys(c.levels) as RuleId[])
      .filter((rule) => c.levels[rule] !== "off")
      // With no commands configured, running checks is left to the agent.
      .filter((rule) => rule !== "commands" || c.commands.length > 0)
      .map((rule) => {
        const [outcome, detail] = check(rule, f, c, t);
        return { rule, level: c.levels[rule], outcome, detail };
      })
  );
}

/**
 * verdict combines rule results: a blocker that failed outranks one still
 * waiting, and caveats only soften.
 */
export function verdict(results: RuleResult[]): Verdict {
  const open = results.filter((r) => r.outcome !== "pass");
  const blocks = open.filter((r) => r.level === "block");
  if (blocks.some((r) => r.outcome === "fail")) return "not-ready";
  if (blocks.length > 0) return "waiting";
  return open.length > 0 ? "ready-with-caveats" : "ready";
}
