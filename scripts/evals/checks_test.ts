import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { skillText } from "./cases.ts";
import { total } from "./checks.ts";
import { AI_PHRASES, kiss, type KissRules } from "./kiss.ts";

const rules: KissRules = {
  maxWords: 8,
  maxSentenceWords: 4,
  mustInclude: ["bun run ci", "#12"],
  checklist: ["x"],
};

const names = (output: string): string[] =>
  kiss.check(output, rules, "").failures.map((failure) => failure.check);

test("passes a good output", () => {
  const output = "Run `bun run ci`. See #12.";
  const { parts, failures } = kiss.check(output, rules, "");
  deepStrictEqual(failures, []);
  strictEqual(total({ ...parts, checklist: 1 }), 1);
});

test("fails each kind of check, under a name without the details", () => {
  const output = "This is a crucial and very long sentence about it. Ok.";
  const { parts } = kiss.check(output, rules, "");
  deepStrictEqual(parts, { length: 0, sentences: 0.5, phrases: 0, include: 0 });
  deepStrictEqual(names(output), [
    "word budget",
    "sentence limit",
    "AI-writing phrases",
    "required: bun run ci",
    "required: #12",
  ]);
});

test("an empty output passes neither length nor sentences", () => {
  const { parts } = kiss.check("", rules, "");
  deepStrictEqual([parts.length, parts.sentences], [0, 0]);
  deepStrictEqual(names("").slice(0, 2), ["word budget", "sentence limit"]);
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
