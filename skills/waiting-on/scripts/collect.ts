/**
 * waiting-on collector. Read-only: GitHub GraphQL search plus REST thread reads,
 * JSON on stdout, no writes and no cache file.
 *
 * Usage: collect.ts [--user login] [--all] [owner|owner/repo]
 *        collect.ts --detail owner/repo#number
 */
import process from "node:process";
import { parseArgs } from "./args.ts";
import { classify } from "./classify.ts";
import { detail } from "./detail.ts";
import { resolveLogin, viewer } from "./gh.ts";
import { byPriority, isStale } from "./order.ts";
import { MOVES } from "./types.ts";
import { buildSearches, searchAll } from "./searches.ts";
import type { Ball, Item, Move } from "./types.ts";

// About 20 KB of JSON. Many agents cut off longer command output.
const SHOWN = 40;

// Permissions that cannot merge: an outside contributor waits for a maintainer.
const READERS = ["READ", "TRIAGE"];

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  if (args[0] === "--detail") {
    const key = args[1];
    if (key === undefined) {
      throw new Error("--detail expects owner/repo#number");
    }
    console.log(JSON.stringify(await detail(key), null, 2));
    return;
  }

  const { user, scope, all } = parseArgs(args);
  const me = await viewer();
  const who = user === undefined ? me : await resolveLogin(user);
  const searches = buildSearches(who, scope);

  const items: Item[] = [];
  const seen = new Set<string>();
  let pages = 0;
  let truncated = false;
  const withheld: string[] = [];
  // Hits of the review-requested search, which also covers the user's teams.
  const requested = new Set<string>();
  for (const search of searches) {
    const result = await searchAll(search);
    pages += result.pages;
    truncated ||= result.truncated;
    withheld.push(...result.withheld);
    for (const item of result.items) {
      const key = `${item.repository.nameWithOwner}#${item.number}`;
      if (search.includes("review-requested:")) requested.add(key);
      if (seen.has(key)) continue;
      seen.add(key);
      items.push(item);
    }
  }

  const balls: Ball[] = [];
  const skipped = { closed: 0, drafts: 0, archived: 0, notActionable: 0 };
  for (const item of items) {
    if (item.closed || item.merged === true) {
      skipped.closed++;
    } else if (item.isDraft === true) {
      skipped.drafts++;
    } else if (item.repository.isArchived) {
      skipped.archived++;
    } else {
      const key = `${item.repository.nameWithOwner}#${item.number}`;
      // GitHub tells only the authenticated account's permission.
      const permission = item.repository.viewerPermission ?? "";
      const mayMerge = who !== me || !READERS.includes(permission);
      const ball = classify(item, who, requested.has(key), mayMerge);
      if (ball === null) skipped.notActionable++;
      else balls.push(ball);
    }
  }
  balls.sort(byPriority());

  const counts = Object.fromEntries(MOVES.map((move) => [move, 0])) as Record<
    Move,
    number
  >;
  for (const ball of balls) counts[ball.move]++;
  const shown = all ? balls : balls.slice(0, SHOWN);
  console.log(
    JSON.stringify(
      {
        user: who,
        viewer: me,
        scope: scope ?? null,
        generatedAt: new Date().toISOString(),
        searches,
        meta: {
          pages,
          truncated,
          withheld: { count: withheld.length, reasons: [...new Set(withheld)] },
          scanned: items.length,
          skipped,
          counts,
          stale: balls.filter((ball) => isStale(ball)).length,
          notShown: balls.length - shown.length,
        },
        balls: shown,
      },
      null,
      2,
    ),
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
