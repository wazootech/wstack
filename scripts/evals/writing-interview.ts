// The eval of the writing-interview skill. By default a case scores the outline
// step: notes go in, an outline in the author's words comes out. A case with
// `"step": "question"` scores the agent's next round of the interview.
import { missingLines } from "../../skills/writing-interview/scripts/outline.ts";
import { numbered } from "./text.ts";
import type { Checked, Rules, SkillEval } from "./types.ts";
import {
  questionJudgePrompt,
  questionPrompt,
} from "./writing-interview-question.ts";

/** InterviewRules is a writing-interview case.json. */
export interface InterviewRules extends Rules {
  /** The case scores the next round of questions, not the outline. */
  step?: "question";
}

/** A code fence around the whole reply is how it is sent, not the outline. */
const FENCE = /^```[\w-]*\n([\s\S]*?)\n?```$/;

function parseRules(json: string, where: string): InterviewRules {
  const rules = JSON.parse(json) as Partial<InterviewRules>;
  const list: unknown = rules.checklist;
  if (
    !Array.isArray(list) ||
    list.length === 0 ||
    !list.every((item) => typeof item === "string")
  ) {
    throw new Error(`${where}: needs a checklist`);
  }
  if (rules.step !== undefined && rules.step !== "question") {
    throw new Error(`${where}: step must be "question"`);
  }
  return rules as InterviewRules;
}

function check(output: string, rules: InterviewRules, input: string): Checked {
  // Only the judge can mark a round of questions.
  if (rules.step === "question") return { parts: {}, failures: [] };
  const outline = FENCE.exec(output.trim())?.[1] ?? output;
  // With no notes to match, every line that has text is reported.
  const lines = missingLines(outline, []).length;
  const added = missingLines(outline, [input]);
  const failures =
    lines === 0
      ? [{ check: "empty outline", detail: "no lines" }]
      : added.length === 0
        ? []
        : [
            {
              check: "lines not in the notes",
              detail: added.map((line) => line.text).join(" | "),
            },
          ];
  const verbatim = lines === 0 ? 0 : 1 - added.length / lines;
  return { parts: { verbatim }, failures, zero: lines === 0 };
}

function writePrompt(
  instructions: string,
  input: string,
  { step }: InterviewRules,
): string {
  if (step === "question") return questionPrompt(instructions, input);
  return `Follow these instructions.

<instructions>
${instructions}
</instructions>

The author's notes are below. Do only the outline step: there is no interview
and no one to ask. Reply with only the outline: no preamble and no remarks
after it. Do not use any tools.

<notes>
${input}
</notes>`;
}

function judgePrompt(
  input: string,
  output: string,
  { step, checklist }: InterviewRules,
): string {
  if (step === "question") return questionJudgePrompt(input, output, checklist);
  return `An assistant turned an author's notes into an outline. Judge the
outline.

<notes>
${input}
</notes>

<outline>
${output}
</outline>

For each statement, decide whether it is true of the outline. Read the outline
on its own, as a reader without the notes would. A statement is false if the
meaning is missing, changed, or only half there.

${numbered(checklist)}

Reply with only JSON, one entry per statement, in order:
{"results":[{"pass":true,"why":"a few words"}]}`;
}

/** writingInterview is the eval of the writing-interview skill. */
export const writingInterview: SkillEval<InterviewRules> = {
  baseline: "Turn these notes into an outline.",
  parseRules,
  writePrompt,
  judgePrompt,
  check,
};
