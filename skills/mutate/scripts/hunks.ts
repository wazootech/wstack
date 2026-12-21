/** Reads the added and edited line ranges out of a `git diff -U0`. */

/** Ranges is what a diff leaves to mutate. */
export interface Ranges {
  /** `file:start-end`, ready for Stryker's `--mutate`. */
  ranges: string[];
  /** Ranges in paths Stryker reads as globs, so it rejects a line range. */
  globs: string[];
  /** Places where lines were only removed, as `file:line`. */
  removals: string[];
}

const HUNK = /^@@ -\S+ \+(\d+)(?:,(\d+))? @@/;
const GLOB = /[*?[\]{}]|[@+!]\(/;

/** parseDiff reads the new side of every hunk in a unified diff. */
export function parseDiff(diff: string): Ranges {
  const found: Ranges = { ranges: [], globs: [], removals: [] };
  let file = "";
  let header = false;
  for (const line of diff.split("\n")) {
    if (line.startsWith("diff --git ")) {
      header = true;
      file = "";
    } else if (header && line.startsWith("+++ ")) {
      // Git ends a path that has a space with a tab.
      const path = line.slice(4).replace(/\t?\r?$/, "");
      file = path.startsWith("b/") ? path.slice(2) : "";
    }
    const hunk = HUNK.exec(line);
    if (!hunk) continue;
    header = false;
    if (file === "") continue;
    const start = Number(hunk[1]);
    const count = Number(hunk[2] ?? 1);
    if (count === 0) {
      found.removals.push(`${file}:${Math.max(start, 1)}`);
      continue;
    }
    const range = `${file}:${start}-${start + count - 1}`;
    (GLOB.test(file) ? found.globs : found.ranges).push(range);
  }
  return found;
}
