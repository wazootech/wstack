// The prompts for the agent under test and for the model that grades it.

/** writePrompt asks an agent to rewrite `input` by following `skill`. */
export function writePrompt(skill: string, input: string): string {
  return `Follow this writing skill.

<skill>
${skill}
</skill>

Rewrite the text below by following the skill. Reply with only the rewritten
text: no preamble, no notes and no word counts. Do not use any tools.

<text>
${input}
</text>`;
}

/** judgePrompt asks a model which checklist statements are true. */
export function judgePrompt(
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

/** Verdict is the judge's answer to one checklist statement. */
export interface Verdict {
  pass: boolean;
  why: string;
}

/** parseVerdicts reads the judge's reply, which must answer every statement. */
export function parseVerdicts(reply: string, count: number): Verdict[] {
  const json = /\{[\s\S]*\}/.exec(reply)?.[0] ?? "{}";
  const { results } = JSON.parse(json) as { results?: unknown };
  if (!Array.isArray(results) || results.length !== count) {
    throw new Error(`judge did not answer ${count} statements: ${reply}`);
  }
  return results.map((entry: Partial<Verdict> | null) => {
    if (typeof entry?.pass !== "boolean") {
      throw new Error(`judge gave no pass or fail: ${reply}`);
    }
    return { pass: entry.pass, why: String(entry.why ?? "") };
  });
}
