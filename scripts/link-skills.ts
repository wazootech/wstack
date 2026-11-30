// Links every skill in this checkout into the user skill folders that agents
// read, so each agent uses the same copy. Never replaces anything that exists.
import {
  lstatSync,
  mkdirSync,
  readdirSync,
  realpathSync,
  symlinkSync,
} from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const dryRun = process.argv.includes("--dry-run");
const skills = join(import.meta.dirname, "..", "skills");
// Claude Code reads ~/.claude/skills. Codex and OpenCode read ~/.agents/skills.
const folders = [".claude", ".agents"].map((name) =>
  join(homedir(), name, "skills"),
);

/** state says what is at `path` now, compared with the skill it should link to. */
function state(path: string, source: string): "missing" | "linked" | "taken" {
  try {
    lstatSync(path);
  } catch {
    return "missing";
  }
  try {
    return realpathSync(path) === realpathSync(source) ? "linked" : "taken";
  } catch {
    return "taken"; // a broken link
  }
}

let taken = 0;
for (const entry of readdirSync(skills, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const source = join(skills, entry.name);
  for (const folder of folders) {
    const path = join(folder, entry.name);
    const found = state(path, source);
    if (found === "missing" && !dryRun) {
      mkdirSync(folder, { recursive: true });
      // A junction needs no extra permission on Windows; elsewhere it is ignored.
      symlinkSync(source, path, "junction");
    }
    if (found === "taken") taken += 1;
    const verb = {
      missing: dryRun ? "would link" : "linked",
      linked: "already linked",
      taken: "SKIPPED, something else is there",
    }[found];
    console.log(`${verb}: ${path}`);
  }
}
if (taken > 0) process.exit(1);
