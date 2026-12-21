/**
 * Prints the changed lines of a checkout as a `--mutate` value for Stryker:
 * `file:start-end,file:start-end`, with paths relative to the project folder.
 * It compares the working tree with `<base>`, so uncommitted edits count.
 *
 * Usage: ranges.ts <project-dir> <base> [pathspec...]
 *
 * It lists TypeScript and JavaScript files, without tests and type
 * declarations. A pathspec replaces those file types, and an `:(exclude)`
 * pathspec adds to what is left out.
 */
import { spawnSync } from "node:child_process";
import process from "node:process";
import { parseDiff } from "./hunks.ts";

const [dir, base, ...pathspecs] = process.argv.slice(2);
const excluded = (spec: string) => spec.startsWith(":(exclude");
const included = pathspecs.filter((spec) => !excluded(spec));
const sources = ["ts", "tsx", "mts", "cts", "js", "jsx", "mjs", "cjs"];
const tests = ["*.test.*", "*.spec.*", "*.d.ts", "*.d.mts", "*.d.cts"];
const testFolders = ["__tests__", "test", "tests"];
const paths = [
  ...(included.length ? included : sources.map((type) => `*.${type}`)),
  ...tests.map((name) => `:(exclude)${name}`),
  ...testFolders.map((name) => `:(exclude,glob)**/${name}/**`),
  ...pathspecs.filter(excluded),
];

if (dir === undefined || base === undefined) {
  console.error("Usage: ranges.ts <project-dir> <base> [pathspec...]");
  process.exit(2);
}

// The flags override user settings that would change the diff's shape.
const flags =
  "-c core.quotePath=false diff -U0 --relative --no-color --no-ext-diff " +
  "--no-textconv --src-prefix=a/ --dst-prefix=b/ --find-renames";
const git = spawnSync("git", [...flags.split(" "), base, "--", ...paths], {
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
