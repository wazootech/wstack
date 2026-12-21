import assert from "node:assert/strict";
import { test } from "node:test";
import { report } from "./report.ts";

const project = { number: 4, title: "v1", url: "u", closed: false };

test("report counts every status and lists only items not Done", () => {
  const items = [
    {
      status: "Done",
      content: { number: 1, repository: "o/r", title: "shipped" },
    },
    {
      status: "Todo",
      content: { number: 2, repository: "o/r", title: "next" },
    },
    { title: "a draft" },
  ];
  const out = report({ ...project, items, total: 3 });
  assert.match(out, /Done: 1, Todo: 1, No status: 1/);
  assert.match(out, /### Todo\n- o\/r#2 next/);
  assert.match(out, /### No status\n- a draft/);
  assert.doesNotMatch(out, /shipped|INCOMPLETE/);
});

test("report says when not every item was read", () => {
  assert.match(
    report({ ...project, items: [], total: 5 }),
    /INCOMPLETE: read 0 of 5/,
  );
});
