import { deepStrictEqual, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { shape } from "./threads.ts";

const note = (body: string, state = "SUBMITTED") => ({
  author: { login: "mona" },
  body,
  state,
  createdAt: "2026-11-24T00:00:00Z",
});
const thread = (totalCount: number, ...nodes: ReturnType<typeof note>[]) => ({
  isResolved: true,
  path: "a.ts",
  comments: { totalCount, nodes },
});

test("threads keep their state, and count what was left out", () => {
  const raw = { totalCount: 3, nodes: [thread(4, note("Rename."))] };
  const { threads, omitted } = shape(raw);
  strictEqual(omitted, 5);
  deepStrictEqual(threads, [
    {
      resolved: true,
      path: "a.ts",
      comments: [
        { author: "mona", body: "Rename.", at: "2026-11-24T00:00:00Z" },
      ],
    },
  ]);
});

test("an unsent draft is not part of the conversation", () => {
  const raw = { totalCount: 1, nodes: [thread(1, note("Hm.", "PENDING"))] };
  deepStrictEqual(shape(raw).threads, []);
});
