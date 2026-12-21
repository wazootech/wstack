import { execFileSync } from "node:child_process";
import { type Item, type Project, report } from "./report.ts";

const USAGE = "usage: status.ts <owner> [project-number...]";
const LIMIT = 2000;

/** View is what `gh project view` and `gh project list` say about a project. */
type View = Omit<Project, "items" | "total"> & {
  items: { totalCount: number };
};

/** gh runs a `gh project` command and parses its JSON. */
function gh<T>(owner: string, args: string[]): T {
  const out = execFileSync(
    "gh",
    ["project", ...args, "--owner", owner, "--format", "json"],
    {
      encoding: "utf8",
      maxBuffer: 256 * 1024 * 1024,
    },
  );
  return JSON.parse(out) as T;
}

const [owner, ...numbers] = process.argv.slice(2);
if (!owner || owner.startsWith("-") || numbers.some((n) => !/^\d+$/.test(n))) {
  console.error(USAGE);
  process.exit(2);
}

const views = numbers.length
  ? numbers.map((n) => gh<View>(owner, ["view", n]))
  : gh<{ projects: View[] }>(owner, ["list", "--limit", "100"]).projects;

for (const view of views) {
  const args = ["item-list", String(view.number), "--limit", String(LIMIT)];
  const { items } = gh<{ items: Item[] }>(owner, args);
  console.log(`${report({ ...view, items, total: view.items.totalCount })}\n`);
}
if (!views.length) console.log(`No open projects for ${owner}.`);
