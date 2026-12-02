import { deepStrictEqual, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { classify } from "./classify.ts";
import {
  comment,
  day,
  inThreads,
  ME,
  mine,
  moves,
  pr,
  requestOf,
  said,
} from "./test_builders.ts";

const thumbs = { nodes: [{ user: { login: ME } }] };

test("later chatter does not answer an ask", () => {
  const named = said(
    comment("bo", `@${ME} can you decide?`, 2),
    comment("cy", "Same here, +1.", 3),
  );
  strictEqual(classify(pr({ comments: named }), ME)?.who, "bo");
  const open = said(
    comment("bo", "Can you rename this?", 2),
    comment("cy", "Nice work.", 3),
  );
  strictEqual(classify(mine({ comments: open }), ME)?.since, day(2));
});

test("an older question on someone else's item is not mine", () => {
  const item = pr({
    comments: said(
      comment(ME, "Same problem.", 1),
      comment("bo", "Which version?", 2),
      comment("sam", "The latest one.", 3),
    ),
  });
  strictEqual(classify(item, ME), null);
});

test("a thumbs-up clears what came before it, not what came after", () => {
  const seen = { ...comment("cy", "Merged upstream.", 3), thumbs };
  const ask = comment("bo", "Can you rename this?", 2);
  deepStrictEqual(moves(mine({ comments: said(ask, seen) })), []);
  const later = comment("bo", "And this one?", 4);
  const item = mine({ comments: said(ask, seen, later) });
  strictEqual(classify(item, ME)?.since, day(4));
});

test("a quoted question or one in code asks nothing", () => {
  for (const body of [
    "> Should we ship it?\n\nYes, shipped.",
    "Fixed with `a?.b`.",
    "```ts\nconst x = a ? b : c;\n```",
  ]) {
    deepStrictEqual(
      moves(mine({ comments: said(comment("bo", body, 2)) })),
      [],
    );
  }
});

test("a requested reviewer owes no reply in other people's threads", () => {
  const item = pr({
    ...requestOf(ME, 2),
    reviewThreads: inThreads([
      comment("bo", "Rename.", 3),
      comment("sam", "Done.", 4),
    ]),
  });
  deepStrictEqual(moves(item), ["Review"]);
});

test("a mention in a review thread reaches someone new to the item", () => {
  const item = pr({
    reviewThreads: inThreads([comment("bo", `@${ME} is this safe?`, 2)]),
  });
  deepStrictEqual(moves(item), ["Reply"]);
});

test("a review request is dated from when it was made", () => {
  const ball = classify(pr(requestOf(ME, 2)), ME);
  strictEqual(ball?.since, day(2));
  strictEqual(ball.who, "sam");
  const team = {
    reviewRequests: { nodes: [{ requestedReviewer: {} }] },
    requests: {
      nodes: [
        { createdAt: day(3), actor: { login: "bo" }, requestedReviewer: {} },
      ],
    },
  };
  strictEqual(classify(pr(team), ME, true)?.since, day(3));
  strictEqual(classify(pr(team), ME, true)?.who, "bo");
});
