/** Merges the head commit into the current base in a temporary worktree. */
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { must, run, shell } from "./exec.ts";
import type { Facts, Trial } from "./types.ts";

/**
 * trial fetches into `dir`'s repository, merges `facts.head` into the base
 * in a temporary worktree, and runs `commands` there only when `runCommands`
 * is set. It always removes the worktree.
 */
export function trial(
  dir: string,
  facts: Facts,
  commands: string[],
  runCommands: boolean,
): Trial {
  must(
    "git",
    ["fetch", "-q", "origin", facts.base, `pull/${facts.number}/head`],
    dir,
  );
  const tmp = mkdtempSync(join(tmpdir(), "mergeable-"));
  rmSync(tmp, { recursive: true, force: true });
  must(
    "git",
    ["worktree", "add", "-q", "--detach", tmp, `origin/${facts.base}`],
    dir,
  );
  try {
    // Each worktree has its own FETCH_HEAD, so merge the recorded commit.
    const merge = run("git", ["merge", "--no-ff", "--no-edit", facts.head], {
      cwd: tmp,
    });
    if (!merge.ok) {
      const conflicts = must(
        "git",
        ["diff", "--name-only", "--diff-filter=U"],
        tmp,
      );
      run("git", ["merge", "--abort"], { cwd: tmp });
      const files = conflicts.split("\n").filter(Boolean);
      return {
        conflicts: files.length > 0 ? files : ["(merge failed)"],
        commands: [],
        ran: false,
      };
    }
    if (!runCommands) return { conflicts: [], commands: [], ran: false };
    const results = [];
    for (const command of commands) {
      const r = shell(command, tmp);
      results.push({ command, ok: r.ok, tail: r.out });
      if (!r.ok) break;
    }
    return { conflicts: [], commands: results, ran: true };
  } finally {
    const removed = run("git", ["worktree", "remove", "--force", tmp], {
      cwd: dir,
    });
    if (!removed.ok) rmSync(tmp, { recursive: true, force: true });
    run("git", ["worktree", "prune"], { cwd: dir });
  }
}
