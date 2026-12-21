// Reads the cases and the skill text that an eval runs.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { EvalCase, Rules } from "./types.ts";

/** ROOT is the repository's top folder. */
export const ROOT: string = join(import.meta.dirname, "..", "..");

const isStrings = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === "string");

/** parseRules reads a case.json and fails on a missing or mistyped field. */
export function parseRules(json: string, where: string): Rules {
  const rules = JSON.parse(json) as Partial<Rules>;
  if (
    !(Number(rules.maxWords) > 0) ||
    !(Number(rules.maxSentenceWords) > 0) ||
    !isStrings(rules.mustInclude) ||
    !isStrings(rules.checklist) ||
    rules.checklist.length === 0
  ) {
    throw new Error(
      `${where}: needs maxWords, maxSentenceWords, mustInclude and a checklist`,
    );
  }
  return rules as Rules;
}

const read = (path: string): string =>
  readFileSync(path, "utf8").replaceAll("\r\n", "\n");

/** loadCases reads every case folder of `skill`, in name order. */
export function loadCases(skill: string): EvalCase[] {
  const folder = join(ROOT, "evals", skill);
  return readdirSync(folder, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort()
    .map((name) => {
      const path = join(folder, name, "case.json");
      return {
        name,
        input: read(join(folder, name, "input.md")),
        rules: parseRules(read(path), path),
      };
    });
}

/** hash is a short fingerprint of `value`. */
export function hash(value: unknown): string {
  const text = JSON.stringify(value);
  return createHash("sha256").update(text).digest("hex").slice(0, 12);
}

/** skillText reads SKILL.md from the checkout, or from a git ref. */
export function skillText(skill: string, ref?: string): string {
  const path = `skills/${skill}/SKILL.md`;
  if (ref === undefined) return read(join(ROOT, path));
  return execFileSync("git", ["show", `${ref}:${path}`], {
    cwd: ROOT,
    encoding: "utf8",
  }).replaceAll("\r\n", "\n");
}
