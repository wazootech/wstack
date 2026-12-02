import { rejects, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { retrying } from "./retry.ts";

function failing(times: number, message: string) {
  const calls = { count: 0 };
  const attempt = async () => {
    calls.count++;
    if (calls.count <= times) throw new Error(message);
    return "done";
  };
  return { calls, attempt };
}

test("a passing server error is tried again", async () => {
  const { calls, attempt } = failing(2, "gh: HTTP 502");
  strictEqual(await retrying(attempt, [0, 0]), "done");
  strictEqual(calls.count, 3);
});

test("a server error that persists is reported", async () => {
  const { calls, attempt } = failing(9, "gh: HTTP 504");
  await rejects(retrying(attempt, [0, 0]), /HTTP 504/);
  strictEqual(calls.count, 3);
});

test("other errors fail at once", async () => {
  const { calls, attempt } = failing(9, "gh: HTTP 401");
  await rejects(retrying(attempt, [0, 0]), /HTTP 401/);
  strictEqual(calls.count, 1);
});

test("a query GitHub gave up on is tried again", async () => {
  const message = "gh: Something went wrong while executing your query.";
  const { calls, attempt } = failing(1, message);
  strictEqual(await retrying(attempt, [0, 0]), "done");
  strictEqual(calls.count, 2);
});
