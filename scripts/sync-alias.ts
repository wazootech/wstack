// Writes `goodnight`'s generated files from `gn`.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { alias, stale } from "./alias.ts";

const changes = stale();
for (const { file, content } of changes) {
  const path = join(alias, file);
  // Removing first keeps a write from following a link back into `gn`.
  rmSync(path, { force: true });
  if (content !== null) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, content);
  }
  const verb = content === null ? "removed" : "wrote";
  console.log(`${verb}: skills/goodnight/${file}`);
}
if (changes.length === 0) console.log("skills/goodnight is up to date");
