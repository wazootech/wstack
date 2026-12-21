import {
  deepStrictEqual,
  ok,
  rejects,
  strictEqual,
  throws,
} from "node:assert/strict";
import { test } from "node:test";
import { ask } from "./agent.ts";
import { loadCases, parseRules } from "./cases.ts";
import { check } from "./checks.ts";
import { parseVerdicts } from "./grade.ts";
import { runAll } from "./run.ts";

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
    { skill: "s", agent: fake("console.log('ok')"), judge: fake(judge) },
    [{ name: "one", input: "text", rules }],
    2,
  );
  const scores = results.map((r) => [r.run, r.score]);
  deepStrictEqual(scores, [
    [1, 0.9],
    [2, 0.9],
  ]);
});

test("rejects a case without a checklist", () => {
  throws(() => parseRules('{"maxWords":1}', "c"), /c: needs/);
});

test("every kiss case is valid and too long as written", () => {
  const cases = loadCases("kiss");
  ok(cases.length >= 5);
  for (const { name, input, rules } of cases) {
    const { parts } = check(input, rules);
    deepStrictEqual([name, parts.length, parts.include], [name, 0, 1]);
  }
});

test("runs a custom agent as a shell command line", async () => {
  strictEqual(await ask("echo ok", ""), "ok");
});
