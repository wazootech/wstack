import {
  deepStrictEqual,
  ok,
  rejects,
  strictEqual,
  throws,
} from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { ask } from "./agent.ts";
import { loadCases, ROOT } from "./cases.ts";
import { parseVerdicts } from "./grade.ts";
import { kiss } from "./kiss.ts";
import { runAll } from "./run.ts";
import { skillEval } from "./skills.ts";
import { summarize } from "./summary.ts";
import type { SkillEval } from "./types.ts";

/** fake is an agent that runs a Bun one-liner, so no test calls a model. */
const fake = (code: string): string[] => [process.execPath, "-e", code];
const echo = "process.stdout.write(await Bun.stdin.text())";

test("sends the prompt on stdin and returns stdout", async () => {
  strictEqual(await ask(fake(echo), "hello\n"), "hello");
  await rejects(ask(fake("process.exit(3)"), "x"), /exited 3/);
});

test("reads the judge's verdicts and rejects a short reply", () => {
  const reply = 'Sure:\n{"results":[{"pass":true,"why":"there"}]}';
  deepStrictEqual(parseVerdicts(reply, 1), [{ pass: true, why: "there" }]);
  throws(() => parseVerdicts(reply, 2), /2 statements/);
  throws(() => parseVerdicts('{"results":[{}]}', 1), /pass or fail/);
});

test("scores each run of each case", async () => {
  const rules = {
    maxWords: 5,
    maxSentenceWords: 20,
    mustInclude: [],
    checklist: ["a", "b"],
  };
  const judge = `console.log('{"results":[{"pass":true},{"pass":false}]}')`;
  const results = await runAll(
    {
      evaluation: kiss,
      instructions: "s",
      agent: fake("console.log('ok')"),
      judge: fake(judge),
    },
    [{ name: "one", input: "text", rules }],
    2,
  );
  const scores = results.map((r) => [r.run, r.score]);
  deepStrictEqual(scores, [
    [1, 0.9],
    [2, 0.9],
  ]);
});

test("uses the skill's own prompts and script checks", async () => {
  const failure = { check: "own check", detail: "" };
  const evaluation: SkillEval = {
    baseline: "base",
    parseRules: () => ({ checklist: ["a"] }),
    writePrompt: (instructions, input) => `write ${instructions} ${input}`,
    judgePrompt: () => "judge",
    check: () => ({ parts: { own: 0 }, failures: [failure] }),
  };
  const judge = `console.log('{"results":[{"pass":true}]}')`;
  const [result] = await runAll(
    { evaluation, instructions: "base", agent: fake(echo), judge: fake(judge) },
    [{ name: "one", input: "text", rules: { checklist: ["a"] } }],
    1,
  );
  strictEqual(result?.output, "write base text");
  deepStrictEqual(result.parts, { own: 0, checklist: 1 });
  deepStrictEqual(result.failures, [failure]);
});

test("counts failed runs per check and scores each group", () => {
  const rules = { checklist: ["a"] };
  const cases = [
    { name: "easy", input: "one two", rules },
    { name: "tough", input: "one two", rules: { ...rules, hard: true } },
  ];
  const result = (name: string, run: number, score: number) => ({
    name,
    run,
    score,
    words: 1,
    output: "ok",
    parts: { checklist: score },
    // The detail differs between runs; the name of the check does not.
    failures: score === 1 ? [] : [{ check: "checklist: a", detail: `${run}` }],
  });
  const results = [
    result("easy", 1, 1),
    result("easy", 2, 1),
    result("tough", 1, 0),
    result("tough", 2, 0),
  ];
  const summary = summarize(results, cases);
  deepStrictEqual(summary.failed, {
    easy: {},
    tough: { "checklist: a": 2 },
  });
  deepStrictEqual(summary.groups, { standard: 1, hard: 0 });
  strictEqual(summary.score, 0.5);
});

test("refuses --baseline with --save or --ref", () => {
  for (const extra of [["--save"], ["--ref", "main"]]) {
    const args = ["scripts/eval.ts", "kiss", "--baseline", ...extra];
    // An agent that fails at once, in case the guard ever lets the run start.
    args.push("--agent", "exit 1");
    const { stderr } = spawnSync(process.execPath, args, {
      cwd: ROOT,
      encoding: "utf8",
    });
    ok(stderr.includes("cannot be combined"), stderr);
  }
});

test("rejects a case without a checklist, and an unknown skill", () => {
  throws(() => kiss.parseRules('{"maxWords":1}', "c"), /c: needs/);
  throws(() => skillEval("nope"), /no eval for nope/);
});

test("every kiss case is valid and too long as written", () => {
  const cases = loadCases("kiss", kiss.parseRules);
  ok(cases.length >= 5);
  for (const { name, input, rules } of cases) {
    const { parts } = kiss.check(input, rules, input);
    deepStrictEqual([name, parts.length, parts.include], [name, 0, 1]);
  }
});

test("runs a custom agent as a shell command line", async () => {
  strictEqual(await ask("echo ok", ""), "ok");
});

test("a --baseline run uses a case's own baseline", async () => {
  const judge = `console.log('{"results":[{"pass":true}]}')`;
  const rules = { checklist: ["a"], baseline: "own" };
  const run = async (baseline: boolean) => {
    const [result] = await runAll(
      {
        evaluation: {
          ...kiss,
          writePrompt: (instructions: string) => instructions,
          check: () => ({ parts: {}, failures: [] }),
        },
        instructions: "shared",
        baseline,
        agent: fake(echo),
        judge: fake(judge),
      },
      [{ name: "one", input: "text", rules }],
      1,
    );
    return result?.output;
  };
  strictEqual(await run(true), "own");
  strictEqual(await run(false), "shared");
});

test("averages a part over only the runs that have it", () => {
  const rules = { checklist: ["a"] };
  const result = (name: string, parts: Record<string, number>) => ({
    name,
    run: 1,
    score: 1,
    words: 1,
    output: "ok",
    parts,
    failures: [],
  });
  const summary = summarize(
    [
      result("one", { checklist: 1 }),
      result("two", { verbatim: 0.5, checklist: 0 }),
    ],
    [
      { name: "one", input: "a", rules },
      { name: "two", input: "a", rules },
    ],
  );
  deepStrictEqual(summary.parts, { checklist: 0.5, verbatim: 0.5 });
});
