/** Runs gh and git without a shell, and shell commands where a config asks. */
import { spawnSync } from "node:child_process";
import process from "node:process";

/** Forced terminal output would put color codes in the JSON. */
function plain(): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { ...process.env, NO_COLOR: "1" };
  delete env.GH_FORCE_TTY;
  delete env.CLICOLOR_FORCE;
  return env;
}

/** Ran is a finished process: whether it succeeded, and its output. */
export interface Ran {
  ok: boolean;
  out: string;
  err: string;
}

/** run runs a program without a shell and returns how it went. */
export function run(
  bin: string,
  args: string[],
  opts: { cwd?: string; input?: string } = {},
): Ran {
  const r = spawnSync(bin, args, {
    cwd: opts.cwd,
    input: opts.input,
    env: plain(),
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  if (r.error) throw new Error(`could not run ${bin}: ${r.error.message}`);
  return { ok: r.status === 0, out: r.stdout ?? "", err: r.stderr ?? "" };
}

/** must runs a program and returns its output, or throws on failure. */
export function must(bin: string, args: string[], cwd?: string): string {
  const r = run(bin, args, { cwd });
  if (!r.ok) throw new Error(r.err.trim() || `${bin} ${args[0]} failed`);
  return r.out.trim();
}

/**
 * graphql runs a GitHub GraphQL query, piped on stdin: PowerShell mangles
 * inline queries.
 */
export function graphql(query: string, vars: Record<string, string>): unknown {
  const fields = Object.entries(vars).flatMap(([k, v]) => ["-F", `${k}=${v}`]);
  const r = run("gh", ["api", "graphql", ...fields, "-F", "query=@-"], {
    input: query,
  });
  if (!r.ok) throw new Error(r.err.trim() || "gh api graphql failed");
  return JSON.parse(r.out) as unknown;
}

/**
 * shell runs one configured command through the system shell, and keeps the
 * end of its output.
 */
export function shell(command: string, cwd: string): Ran {
  const r = spawnSync(command, {
    cwd,
    shell: true,
    env: plain(),
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  const all = `${r.stdout ?? ""}${r.stderr ?? ""}`.trim();
  return { ok: r.status === 0, out: all.slice(-2000), err: "" };
}
