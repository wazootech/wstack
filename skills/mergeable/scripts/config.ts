/** Reads and checks a repository's mergeable config. */
import { RULES } from "./types.ts";
import type { Config, Level, RuleId } from "./types.ts";

/**
 * CONFIG_PATH is where a repository keeps its rules, read from the base
 * branch.
 */
export const CONFIG_PATH = ".github/mergeable.json";

const LEVELS: Record<RuleId, Level> = {
  draft: "block",
  checks: "block",
  conflicts: "block",
  changesRequested: "block",
  approvals: "block",
  requiredReviewers: "block",
  unresolvedThreads: "block",
  labels: "block",
  size: "caveat",
  requiredBodyText: "caveat",
  protectedPaths: "caveat",
  trialMerge: "block",
  commands: "block",
};

/**
 * defaults returns the opinionated defaults, used for every field a repository
 * leaves out.
 */
export function defaults(): Config {
  return {
    minApprovals: 0,
    requiredReviewers: [],
    blockingLabels: ["do not merge", "do-not-merge", "wip", "blocked"],
    maxChangedLines: 400,
    requiredBodyText: [],
    protectedPaths: [".github/workflows/", CONFIG_PATH],
    commands: [],
    levels: { ...LEVELS },
  };
}

function strings(value: unknown, key: string): string[] {
  if (!Array.isArray(value) || value.some((v) => typeof v !== "string")) {
    throw new Error(`${CONFIG_PATH}: ${key} must be a list of strings`);
  }
  return value as string[];
}

function count(value: unknown, key: string, nullable: boolean): number | null {
  if (nullable && value === null) return null;
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) {
    throw new Error(`${CONFIG_PATH}: ${key} must be a whole number`);
  }
  return value;
}

function levels(value: unknown): Record<RuleId, Level> {
  const out = { ...LEVELS };
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error(`${CONFIG_PATH}: levels must be an object`);
  }
  for (const [rule, level] of Object.entries(value)) {
    if (!(RULES as readonly string[]).includes(rule)) {
      throw new Error(`${CONFIG_PATH}: unknown rule ${rule} in levels`);
    }
    if (level !== "block" && level !== "caveat" && level !== "off") {
      throw new Error(`${CONFIG_PATH}: ${rule} must be block, caveat or off`);
    }
    out[rule as RuleId] = level;
  }
  return out;
}

/**
 * parseConfig merges a parsed config over the defaults; unknown keys are an
 * error.
 */
export function parseConfig(raw: unknown): Config {
  const config = defaults();
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    throw new Error(`${CONFIG_PATH}: expected a JSON object`);
  }
  for (const [key, value] of Object.entries(raw)) {
    switch (key) {
      case "$schema":
        break;
      case "minApprovals":
        config.minApprovals = count(value, key, false) ?? 0;
        break;
      case "maxChangedLines":
        config.maxChangedLines = count(value, key, true);
        break;
      case "requiredReviewers":
      case "blockingLabels":
      case "requiredBodyText":
      case "protectedPaths":
      case "commands":
        config[key] = strings(value, key);
        break;
      case "levels":
        config.levels = levels(value);
        break;
      default:
        throw new Error(`${CONFIG_PATH}: unknown key ${key}`);
    }
  }
  return config;
}
