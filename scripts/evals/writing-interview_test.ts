import assert from "node:assert/strict";
import { test } from "node:test";
import { loadCases } from "./cases.ts";
import { writingInterview } from "./writing-interview.ts";

const notes = `tests are slow. i hate it

- maybe delete the mocks`;

const check = (outline: string) =>
  writingInterview.check(outline, { checklist: ["x"] }, notes);

test("an outline in the notes' words passes", () => {
  const { parts, failures, zero } = check("# tests are slow\n- i hate it");
  assert.equal(parts.verbatim, 1);
  assert.deepEqual(failures, []);
  assert.equal(zero, false);
});

test("counts the share of lines the author did not write", () => {
  const { parts, failures } = check("## The problem\n\n- i hate it");
  assert.equal(parts.verbatim, 0.5);
  assert.equal(failures[0]?.check, "lines not in the notes");
});

test("an empty outline scores 0", () => {
  for (const outline of ["", "## \n- ", "```\n```"]) {
    const { parts, zero } = check(outline);
    assert.equal(parts.verbatim, 0);
    assert.equal(zero, true);
  }
});

test("ignores a code fence around the reply", () => {
  assert.equal(check("```markdown\n- i hate it\n```").parts.verbatim, 1);
});

test("a question case is prompted for the next round and judged only", () => {
  const rules = { checklist: ["x"], step: "question" as const };
  const prompt = writingInterview.writePrompt("s", notes, rules);
  assert.match(prompt, /what you say to the author next/);
  const judged = writingInterview.judgePrompt(notes, "Why?", rules);
  assert.match(judged, /interviewing an author[\s\S]*1\. x/);
  assert.deepEqual(writingInterview.check("Why?", rules, notes).parts, {});
  assert.throws(
    () => writingInterview.parseRules('{"checklist":["x"],"step":"no"}', "c"),
    /c: step/,
  );
});

test("needs a checklist", () => {
  assert.throws(() => writingInterview.parseRules("{}", "here"), /checklist/);
});

test("every case is valid, and its notes pass their own check", () => {
  const cases = loadCases("writing-interview", writingInterview.parseRules);
  assert.equal(cases.length, 6);
  for (const { input, rules } of cases) {
    if (rules.step === "question") continue;
    assert.equal(writingInterview.check(input, rules, input).parts.verbatim, 1);
  }
});
