// Sends a prompt to an agent's command line and returns what it prints.
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/**
 * Agent is how to start an agent. A string is a shell command line. A list is
 * a program and its arguments, run without a shell.
 */
export type Agent = string | string[];

/**
 * claude is the default agent. --safe-mode leaves out installed skills,
 * CLAUDE.md, memory, plugins, hooks and MCP servers, so only the prompt counts.
 */
export function claude(model: string): string[] {
  // prettier-ignore
  return [
    "claude", "-p", "--safe-mode", "--no-session-persistence",
    "--tools", "", "--model", model,
  ];
}

/**
 * ask writes `prompt` to the agent's stdin and resolves with its stdout. The
 * agent starts in an empty folder, so it finds no project instructions.
 */
export function ask(agent: Agent, prompt: string): Promise<string> {
  const cwd = mkdtempSync(join(tmpdir(), "skill-eval-"));
  const [bin = "", ...args] = typeof agent === "string" ? [agent] : agent;
  return new Promise<string>((resolve, reject) => {
    const child = spawn(bin, args, {
      cwd,
      shell: typeof agent === "string",
      timeout: 300_000,
    });
    let out = "";
    let err = "";
    child.stdout.setEncoding("utf8").on("data", (chunk) => (out += chunk));
    child.stderr.setEncoding("utf8").on("data", (chunk) => (err += chunk));
    child.on("error", reject);
    child.on("close", (status) => {
      if (status === 0 && out.trim() !== "") resolve(out.trim());
      else reject(new Error(`agent exited ${status}: ${(err || out).trim()}`));
    });
    child.stdin.end(prompt);
  }).finally(() => rmSync(cwd, { recursive: true, force: true }));
}
