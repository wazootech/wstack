// Turns the results of every run into the score of a skill.
import { mean } from "./checks.ts";
import { countWords } from "./text.ts";
import type { EvalCase, Parts, Result, Summary } from "./types.ts";

const round = (value: number): number => Math.round(value * 1000) / 1000;

const score = (results: Result[]): number =>
  round(mean(results.map((result) => result.score)));

/** summarize averages `results` over runs and cases. */
export function summarize(results: Result[], cases: EvalCase[]): Summary {
  const part = (key: keyof Parts): number =>
    round(mean(results.map((result) => result.parts[key])));
  const input = new Map(cases.map((c) => [c.name, countWords(c.input)]));
  const runs = [...new Set(results.map((result) => result.run))];
  const ratios = results.map((r) => r.words / (input.get(r.name) || 1));
  return {
    score: score(results),
    runs: runs.map((run) => score(results.filter((r) => r.run === run))),
    parts: {
      length: part("length"),
      sentences: part("sentences"),
      phrases: part("phrases"),
      include: part("include"),
      checklist: part("checklist"),
    },
    wordRatio: round(mean(ratios)),
    cases: Object.fromEntries(
      cases.map((c) => [
        c.name,
        score(results.filter((r) => r.name === c.name)),
      ]),
    ),
  };
}
