// The checks a script can decide, and how checks add up to a score.
import { countWords, longSentences, sentences } from "./text.ts";
import type { Parts, Rules } from "./types.ts";

/** AI_PHRASES are the signs of AI writing that the kiss skill lists. */
export const AI_PHRASES: RegExp[] = [
  /\bpivotal\b/i,
  /\bcrucial(ly)?\b/i,
  /\ba testament to\b/i,
  /\blandscape\b/i,
  /\bdelv(e|es|ed|ing)\b/i,
  /\b(serves|stands) as\b/i,
  /\bnot (just|only)\b[^.!?\n]*\bbut\b/i,
  /,\s+(highlighting|underscoring|emphasizing|showcasing|reflecting)\b/i,
  /\bexperts (say|agree|believe)\b/i,
  /\bin summary\b/i,
  /\bin conclusion\b/i,
  /\bI hope this helps\b/i,
  /\blet me know\b/i,
];

/** Checked is what the script checks found in one output. */
export interface Checked {
  parts: Omit<Parts, "checklist">;
  words: number;
  failures: string[];
}

/** check runs every check that needs no model. */
export function check(output: string, rules: Rules): Checked {
  const words = countWords(output);
  const all = sentences(output);
  const long = longSentences(output, rules.maxSentenceWords);
  const phrases = AI_PHRASES.flatMap(
    (phrase) => phrase.exec(output)?.[0] ?? [],
  );
  const lost = rules.mustInclude.filter((part) => !output.includes(part));
  const failures = [
    ...(words > rules.maxWords
      ? [`${words} words, over ${rules.maxWords}`]
      : []),
    ...long.map((sentence) => `long sentence: ${sentence}`),
    ...phrases.map((phrase) => `AI phrase: ${phrase}`),
    ...lost.map((part) => `lost: ${part}`),
  ];
  const parts = {
    length: words > 0 && words <= rules.maxWords ? 1 : 0,
    sentences: all.length === 0 ? 0 : 1 - long.length / all.length,
    phrases: phrases.length === 0 ? 1 : 0,
    include: 1 - lost.length / (rules.mustInclude.length || 1),
  };
  return { parts, words, failures };
}

/** mean averages `values`; an empty list is 0. */
export function mean(values: number[]): number {
  return values.reduce((sum, value) => sum + value, 0) / (values.length || 1);
}

/** total weighs the five parts of a run equally. */
export function total(parts: Parts): number {
  return mean(Object.values(parts));
}
