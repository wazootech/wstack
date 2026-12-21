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

test("reads every notes file", () => {
  assert.deepEqual(numbers("one more thing", "one more thing"), []);
});
