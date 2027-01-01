// Scores a skill on its cases in evals/<skill>/. Calls models: local only.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { claude, type Agent } from "./evals/agent.ts";
import { hash, loadCases, ROOT, skillText } from "./evals/cases.ts";
import { runAll } from "./evals/run.ts";
import { skillEval } from "./evals/skills.ts";
import { summarize } from "./evals/summary.ts";
import type { Saved } from "./evals/types.ts";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    ref: { type: "string" },
    baseline: { type: "boolean", default: false },
    runs: { type: "string", default: "3" },
    case: { type: "string" },
    model: { type: "string", default: "sonnet" },
    agent: { type: "string" },
    judge: { type: "string" },
    out: { type: "string" },
    save: { type: "boolean", default: false },
  },
});
const [skill] = positionals;
const runs = Number(values.runs);
if (!skill || !Number.isInteger(runs) || runs < 1) {
  throw new Error(
    "usage: bun run eval <skill> [--runs n] [--ref git-ref | --baseline]",
  );
}
if (values.baseline && (values.save || values.ref !== undefined)) {
  throw new Error("--baseline cannot be combined with --save or --ref");
}
const evaluation = skillEval(skill);
const cases = loadCases(skill, evaluation.parseRules).filter(
  (c) => values.case === undefined || c.name === values.case,
);
if (cases.length === 0) throw new Error("no case to run");
if (values.save && (values.ref !== undefined || values.case !== undefined)) {
  throw new Error("--save records the checkout on every case");
}

const agent = values.agent ?? claude(values.model);
const judge = values.judge ?? claude(values.model);
const instructions = values.baseline
  ? evaluation.baseline
  : skillText(skill, values.ref);
const { baseline } = values;
const setup = { evaluation, instructions, baseline, agent, judge };
const results = await runAll(setup, cases, runs);
const label = (command: Agent): string =>
  typeof command === "string" ? command : `claude ${values.model}`;
const saved: Saved = {
  ...summarize(results, cases),
  skillHash: hash(instructions),
  casesHash: hash(cases),
  agent: label(agent),
  judge: label(judge),
};
console.log(JSON.stringify(saved, null, 2));
if (values.out !== undefined) {
  writeFileSync(values.out, JSON.stringify({ saved, results }, null, 2));
}

const path = join(ROOT, "evals", skill, "score.json");
if (existsSync(path)) {
  const old = JSON.parse(readFileSync(path, "utf8")) as Saved;
  const same =
    old.casesHash === saved.casesHash &&
    old.agent === saved.agent &&
    old.judge === saved.judge;
  const run = values.baseline ? "baseline run" : "run";
  console.log(
    same
      ? `Committed score ${old.score}, this ${run} ${saved.score}`
      : "The committed score used other cases or models; do not compare.",
  );
}
if (values.save) writeFileSync(path, `${JSON.stringify(saved, null, 2)}\n`);
