// Runs cases against an agent and grades each output.
import { ask, type Agent } from "./agent.ts";
import { check, total } from "./checks.ts";
import { judgePrompt, parseVerdicts, writePrompt } from "./grade.ts";
import type { EvalCase, Result } from "./types.ts";

/** Setup is what every run of an eval shares. */
export interface Setup {
  /** The text of the SKILL.md under test. */
  skill: string;
  agent: Agent;
  judge: Agent;
}

async function runCase(
  setup: Setup,
  { name, input, rules }: EvalCase,
  run: number,
): Promise<Result> {
  const output = await ask(setup.agent, writePrompt(setup.skill, input));
  const prompt = judgePrompt(input, output, rules.checklist);
  const grade = async () =>
    parseVerdicts(await ask(setup.judge, prompt), rules.checklist.length);
  // A judge sometimes replies with broken JSON, so it gets one more try.
  const verdicts = await grade().catch(grade);
  const { parts, words, failures } = check(output, rules);
  const failed = verdicts.flatMap((v, i) =>
    v.pass ? [] : [`checklist: ${rules.checklist[i]} (${v.why})`],
  );
  const checklist = 1 - failed.length / rules.checklist.length;
  return {
    name,
    run,
    output,
    words,
    parts: { ...parts, checklist },
    score: total({ ...parts, checklist }),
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
