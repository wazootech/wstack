// The eval of the kiss skill: it rewrites a text to make it shorter.
import { countWords, longSentences, sentences } from "./text.ts";
import type { Checked, Failure, Rules, SkillEval } from "./types.ts";

/** KissRules is a kiss case.json. */
export interface KissRules extends Rules {
  /** The most words the output may have. */
  maxWords: number;
  /** 20 for instructions, 25 for descriptions. */
  maxSentenceWords: number;
  /** Text that must appear unchanged: commands, links, numbers. */
  mustInclude: string[];
}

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

const isStrings = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === "string");

function parseRules(json: string, where: string): KissRules {
  const rules = JSON.parse(json) as Partial<KissRules>;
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
  return rules as KissRules;
}

function check(output: string, rules: KissRules): Checked {
  const words = countWords(output);
  const all = sentences(output);
  const long = longSentences(output, rules.maxSentenceWords);
  const phrases = AI_PHRASES.flatMap(
    (phrase) => phrase.exec(output)?.[0] ?? [],
  );
  const lost = rules.mustInclude.filter((part) => !output.includes(part));
  const parts = {
    length: words > 0 && words <= rules.maxWords ? 1 : 0,
    sentences: all.length === 0 ? 0 : 1 - long.length / all.length,
    phrases: phrases.length === 0 ? 1 : 0,
    include: 1 - lost.length / (rules.mustInclude.length || 1),
  };
  const failures: Failure[] = [];
  const fail = (name: string, detail: string): void => {
    failures.push({ check: name, detail });
  };
  if (parts.length === 0) {
    fail("word budget", `${words} words, budget ${rules.maxWords}`);
  }
  if (all.length === 0 || long.length > 0) {
    fail("sentence limit", long.join(" | ") || "no sentences");
  }
  if (phrases.length > 0) fail("AI-writing phrases", phrases.join(", "));
  for (const part of lost) fail(`required: ${part}`, "lost");
  return { parts, failures };
}

function writePrompt(instructions: string, input: string): string {
  return `Follow this writing skill.

<skill>
${instructions}
</skill>

Rewrite the text below by following the skill. Reply with only the rewritten
text: no preamble, no notes and no word counts. Do not use any tools.

<text>
${input}
</text>`;
}

function judgePrompt(
  input: string,
  output: string,
  checklist: string[],
): string {
  const items = checklist.map((item, i) => `${i + 1}. ${item}`).join("\n");
  return `An editor rewrote a text to make it shorter. Judge the rewrite.

<original>
${input}
</original>

<rewrite>
${output}
</rewrite>

For each statement, decide whether it is true of the rewrite. Different words
with the same meaning count. A statement is false if the meaning is missing,
changed, or only half there.

${items}

Reply with only JSON, one entry per statement, in order:
{"results":[{"pass":true,"why":"a few words"}]}`;
}

/** kiss is the eval of the kiss skill. */
export const kiss: SkillEval<KissRules> = {
  baseline: "Make the text shorter and clearer.",
  parseRules,
  writePrompt,
  judgePrompt,
  check,
};
