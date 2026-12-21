// Usage: node check-outline.ts <outline> <notes>...
import { readFileSync } from "node:fs";
import { missingLines } from "./outline.ts";

const [outlinePath, ...notePaths] = process.argv.slice(2);
if (outlinePath === undefined || notePaths.length === 0) {
  console.error("Usage: node check-outline.ts <outline> <notes>...");
  process.exit(2);
}

const read = (path: string): string => readFileSync(path, "utf8");
const outline = read(outlinePath);
const missing = missingLines(outline, notePaths.map(read));
for (const line of missing) {
  console.error(
    `${outlinePath}:${line.number}: not in the notes: ${line.text}`,
  );
}
// Markers alone are not an outline.
const empty = !/[\p{L}\p{N}]/u.test(outline);
if (empty) console.error(`${outlinePath}: empty outline`);
if (missing.length > 0 || empty) process.exit(1);
console.log("Every outline line is in the notes.");
