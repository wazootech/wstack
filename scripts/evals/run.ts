// Runs cases against an agent and grades each output.
import { ask, type Agent } from "./agent.ts";
import { total } from "./checks.ts";
import { parseVerdicts } from "./grade.ts";
import { countWords } from "./text.ts";
import type { EvalCase, Result, SkillEval } from "./types.ts";

/** Setup is what every run of an eval shares. */
export interface Setup {
  /** How the skill is prompted and checked. */
  evaluation: SkillEval;
  /** The text of the SKILL.md under test, or the baseline instruction. */
  instructions: string;
  /** This is a --baseline run, so a case's own baseline applies. */
  baseline?: boolean;
  agent: Agent;
  judge: Agent;
}

async function runCase(
  { evaluation, instructions, baseline, agent, judge }: Setup,
  { name, input, rules }: EvalCase,
  run: number,
): Promise<Result> {
  const used = (baseline && rules.baseline) || instructions;
  const output = await ask(agent, evaluation.writePrompt(used, input, rules));
  const prompt = evaluation.judgePrompt(input, output, rules);
  const grade = async () =>
    parseVerdicts(await ask(judge, prompt), rules.checklist.length);
  // A judge sometimes replies with broken JSON, so it gets one more try.
  const verdicts = await grade().catch(grade);
  const { parts, failures, zero } = evaluation.check(output, rules, input);
  const failed = verdicts.flatMap((v, i) =>
    v.pass
      ? []
      : [{ check: `checklist: ${rules.checklist[i]}`, detail: v.why }],
  );
  const checklist = 1 - failed.length / rules.checklist.length;
  return {
    name,
    run,
    output,
    words: countWords(output),
    parts: { ...parts, checklist },
    score: zero ? 0 : total({ ...parts, checklist }),
    failures: [...failures, ...failed],
  };
}

/** runAll runs every case `runs` times, four at once. */
export async function runAll(
  setup: Setup,
  cases: EvalCase[],
  runs: number,
): Promise<Result[]> {
  const jobs = Array.from({ length: runs }, (_, i) => i + 1).flatMap((run) =>
    cases.map((c) => ({ c, run })),
  );
  const results: Result[] = [];
  let next = 0;
  const worker = async (): Promise<void> => {
    for (let i = next++; i < jobs.length; i = next++) {
      const job = jobs[i];
      if (!job) return;
      const result = await runCase(setup, job.c, job.run);
      results[i] = result;
      console.error(`run ${job.run} ${job.c.name}: ${result.score.toFixed(2)}`);
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  return results;
}
