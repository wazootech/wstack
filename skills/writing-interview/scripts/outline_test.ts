import assert from "node:assert/strict";
import { test } from "node:test";
import { missingLines } from "./outline.ts";

const notes = `so tests are slow. i hate it
and nobody runs them

- the fix was   deleting mocks
- ship it`;

const numbers = (outline: string, ...more: string[]): number[] =>
  missingLines(outline, [notes, ...more]).map((line) => line.number);

test("accepts the author's words under any layout", () => {
  const outline = `# tests are slow

- i hate it and nobody runs them
> the fix was deleting mocks
1. ship it`;
  assert.deepEqual(numbers(outline), []);
});

test("reports lines the author did not write", () => {
  const outline = "## Why tests matter\n- I hate it\n- ship it";
  assert.deepEqual(numbers(outline), [1, 2]);
});

test("rejects cut words and joined notes", () => {
  const outline = "- hate it and nobody run\nmocks ship it\ndeleting mock";
  assert.deepEqual(numbers(outline), [1, 2, 3]);
});

test("rejects a word cut at a joint", () => {
  const source = "a non-blocking job, max_retries 2.5 of 1,000";
  const outline = "- blocking job\n- retries\n- 5 of\n- of 1\n- a non";
  assert.deepEqual(numbers(outline, source), [1, 2, 3, 4, 5]);
  assert.deepEqual(numbers("non-blocking job, max_retries 2.5", source), []);
});

test("reads every notes file", () => {
  assert.deepEqual(numbers("one more thing", "one more thing"), []);
});
