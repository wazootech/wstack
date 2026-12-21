import { deepStrictEqual, strictEqual } from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import process from "node:process";
import { test } from "node:test";
import { parseDiff } from "./hunks.ts";

const file = (path: string, ...hunks: string[]) =>
  [`diff --git a/${path} b/${path}`, `+++ b/${path}`, ...hunks].join("\n");

test("reads one line, several lines and removals", () => {
  const diff = file(
    "src/a.ts",
    "@@ -2 +2 @@",
    "@@ -5,0 +6,3 @@ function f() {",
    "@@ -9,2 +11,0 @@",
  );
  deepStrictEqual(parseDiff(diff), {
    ranges: ["src/a.ts:2-2", "src/a.ts:6-8"],
    globs: [],
    removals: ["src/a.ts:11"],
  });
});

test("keeps glob-like paths apart and skips deleted files", () => {
  const diff = [
    file("app/[id].ts", "@@ -1 +1 @@"),
    "diff --git a/gone.ts b/gone.ts",
    "+++ /dev/null",
    "@@ -1,4 +0,0 @@",
  ].join("\n");
  deepStrictEqual(parseDiff(diff), {
    ranges: [],
    globs: ["app/[id].ts:1-1"],
    removals: [],
  });
});

test("an added line that looks like a file header changes nothing", () => {
  const diff = file("a.ts", "@@ -0,0 +1 @@", "+++ b/other.ts", "@@ -3 +4 @@");
  deepStrictEqual(parseDiff(diff).ranges, ["a.ts:1-1", "a.ts:4-4"]);
});

test("prints ranges relative to the project folder", () => {
  const repo = mkdtempSync(join(tmpdir(), "mutate-"));
  const run = (bin: string, args: string[], cwd = repo) => {
    const done = spawnSync(bin, args, { cwd, encoding: "utf8" });
    strictEqual(done.status, 0, done.stderr);
    return done.stdout;
  };
  try {
    const project = join(repo, "my app");
    mkdirSync(project);
    writeFileSync(join(project, "a b.ts"), "1\n2\n3\n");
    writeFileSync(join(repo, "outside.ts"), "1\n");
    run("git", ["init", "-q"]);
    run("git", ["config", "core.autocrlf", "false"]);
    run("git", ["config", "diff.noprefix", "true"]);
    run("git", ["add", "."]);
    const who = ["-c", "user.name=t", "-c", "user.email=t@example.com"];
    run("git", [...who, "commit", "-qm", "base", "--no-gpg-sign"]);
    writeFileSync(join(project, "a b.ts"), "1\ntwo\n3\n4\n");
    writeFileSync(join(repo, "outside.ts"), "2\n");
    const script = join(import.meta.dirname, "ranges.ts");
    const out = run(process.execPath, [script, project, "HEAD"]);
    strictEqual(out.trim(), "a b.ts:2-2,a b.ts:4-4");
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});
