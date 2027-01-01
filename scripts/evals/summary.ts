// Turns the results of every run into the score of a skill.
import { mean } from "./checks.ts";
import { countWords } from "./text.ts";
import type { EvalCase, Result, Summary } from "./types.ts";

const round = (value: number): number => Math.round(value * 1000) / 1000;

const score = (results: Result[]): number =>
  round(mean(results.map((result) => result.score)));

/** failureCounts counts the runs of one case that failed each check. */
function failureCounts(results: Result[]): Record<string, number> {
  const counts = new Map<string, number>();
  for (const { failures } of results) {
    for (const name of new Set(failures.map((failure) => failure.check))) {
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }
  }
  return Object.fromEntries(counts);
}

/** groupScores scores the `hard` cases and the others apart. */
function groupScores(results: Result[], cases: EvalCase[]): Summary["groups"] {
  const hard = new Set(cases.filter((c) => c.rules.hard).map((c) => c.name));
  const groups: Summary["groups"] = {};
  for (const group of ["standard", "hard"] as const) {
    const own = results.filter((r) => hard.has(r.name) === (group === "hard"));
    if (own.length > 0) groups[group] = score(own);
  }
  return groups;
}

/** summarize averages `results` over runs and cases. */
export function summarize(results: Result[], cases: EvalCase[]): Summary {
  // A part is averaged over the runs that have it: cases can check other things.
  const keys = new Set(results.flatMap((result) => Object.keys(result.parts)));
  const parts = [...keys].map((key) => [
    key,
    round(mean(results.flatMap((result) => result.parts[key] ?? []))),
  ]);
  const input = new Map(cases.map((c) => [c.name, countWords(c.input)]));
  const runs = [...new Set(results.map((result) => result.run))];
  const ratios = results.map((r) => r.words / (input.get(r.name) || 1));
  const own = (name: string): Result[] =>
    results.filter((result) => result.name === name);
  return {
    score: score(results),
    runs: runs.map((run) => score(results.filter((r) => r.run === run))),
    groups: groupScores(results, cases),
    parts: Object.fromEntries(parts),
    wordRatio: round(mean(ratios)),
    cases: Object.fromEntries(cases.map((c) => [c.name, score(own(c.name))])),
    failed: Object.fromEntries(
      cases.map((c) => [c.name, failureCounts(own(c.name))]),
    ),
  };
}
