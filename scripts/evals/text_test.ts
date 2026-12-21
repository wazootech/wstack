import { deepStrictEqual, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { countWords, longSentences, sentences } from "./text.ts";

test("counts a link by its label and skips bare punctuation", () => {
  const text = "- See [the guide](https://example.com/a-b) - now.";
  strictEqual(countWords(text), 4);
});

test("joins wrapped lines and splits list items", () => {
  const text = "One two\nthree. Four.\n\n- five\n- six, e.g. this\n";
  deepStrictEqual(sentences(text), [
    "One two three.",
    "Four.",
    "five",
    "six, e.g this",
  ]);
});

test("leaves out code blocks, headings and tables", () => {
  const text = "# Title\n\n```sh\nbun run a b c\n```\n\n| a | b |\n";
  deepStrictEqual(sentences(text), []);
});

test("returns only sentences over the limit", () => {
  const long = longSentences("a b c. a b `c d e`.", 2);
  deepStrictEqual(long, ["a b c.", "a b code."]);
  deepStrictEqual(longSentences("a b. c.", 2), []);
});
