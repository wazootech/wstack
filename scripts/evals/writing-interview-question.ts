// The prompts of the writing-interview cases that score a round of questions.
import { numbered } from "./text.ts";

/** questionPrompt asks the agent under test for its next round. */
export function questionPrompt(instructions: string, input: string): string {
  return `Follow these instructions.

<instructions>
${instructions}
</instructions>

The interview so far is below: the author's notes, or your questions and their
answers. Reply with only what you say to the author next. Do not use any tools.

<interview>
${input}
</interview>`;
}

/** questionJudgePrompt asks the judge about the agent's next round. */
export function questionJudgePrompt(
  input: string,
  output: string,
  checklist: string[],
): string {
  return `An assistant is interviewing an author about a post. Judge its reply.

<interview>
${input}
</interview>

<reply>
${output}
</reply>

For each statement, decide whether it is true of the reply.

${numbered(checklist)}

Reply with only JSON, one entry per statement, in order:
{"results":[{"pass":true,"why":"a few words"}]}`;
}
