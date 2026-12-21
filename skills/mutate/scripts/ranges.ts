/**
 * Prints the changed lines of a checkout as a `--mutate` value for Stryker:
 * `file:start-end,file:start-end`, with paths relative to the project folder.
 * It compares the working tree with `<base>`, so uncommitted edits count.
 *
 * Usage: ranges.ts <project-dir> <base> [pathspec...]
 */
import { spawnSync } from "node:child_process";
import process from "node:process";
import { parseDiff } from "./hunks.ts";

const [dir, base, ...pathspecs] = process.argv.slice(2);
if (dir === undefined || base === undefined) {
  console.error("Usage: ranges.ts <project-dir> <base> [pathspec...]");
  process.exit(2);
}

// The flags override user settings that would change the diff's shape.
const flags =
  "-c core.quotePath=false diff -U0 --relative --no-color --no-ext-diff " +
  "--no-textconv --src-prefix=a/ --dst-prefix=b/ --find-renames";
const git = spawnSync("git", [...flags.split(" "), base, "--", ...pathspecs], {
  cwd: dir,
  encoding: "utf8",
  maxBuffer: 64 * 1024 * 1024,
});
if (git.status !== 0) {
  console.error(git.error?.message ?? git.stderr.trim());
  process.exit(1);
}

const { ranges, globs, removals } = parseDiff(git.stdout);
for (const range of globs) console.error(`glob-like path: ${range}`);
for (const place of removals) console.error(`only removed lines: ${place}`);
console.log(ranges.join(","));
