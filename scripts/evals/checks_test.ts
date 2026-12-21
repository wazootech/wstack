import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { skillText } from "./cases.ts";
import { AI_PHRASES, check, total } from "./checks.ts";
import type { Rules } from "./types.ts";

const rules: Rules = {
  maxWords: 8,
  maxSentenceWords: 4,
  mustInclude: ["bun run ci", "#12"],
  checklist: ["x"],
};

test("passes a good output", () => {
  const { parts, failures } = check("Run `bun run ci`. See #12.", rules);
  deepStrictEqual(failures, []);
  strictEqual(total({ ...parts, checklist: 1 }), 1);
});

test("fails each kind of check", () => {
  const output = "This is a crucial and very long sentence about it. Ok.";
  const { parts, words } = check(output, rules);
  strictEqual(words, 11);
  deepStrictEqual(parts, { length: 0, sentences: 0.5, phrases: 0, include: 0 });
});

test("an empty output passes neither length nor sentences", () => {
  const { parts } = check("", rules);
  deepStrictEqual([parts.length, parts.sentences], [0, 0]);
});

test("catches every phrase the kiss skill quotes", () => {
  const section = skillText("kiss").split("## Not like a chatbot")[1] ?? "";
  const quoted = [...(section.split("\n## ")[0] ?? "").matchAll(/"([^"]+)"/g)]
    .map((match) => (match[1] ?? "").replace(/\s+/g, " "))
    // "is" is the good word, and "-ing" names a form, not a phrase.
    .filter((phrase) => !["is", "-ing"].includes(phrase))
    // The trailing clause only counts after a comma.
    .map((p) => (p.startsWith("highlighting") ? `, ${p}` : p));
  ok(quoted.length > 8);
  const missed = quoted.filter((p) => !AI_PHRASES.some((r) => r.test(p)));
  deepStrictEqual(missed, []);
});
