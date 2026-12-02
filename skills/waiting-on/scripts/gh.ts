/** gh CLI wrapper. The GraphQL query is piped through stdin: PowerShell
 * mangles inline `-f query=...`, but `-F query=@-` works everywhere. */
import { spawn } from "node:child_process";
import process from "node:process";

/** Forced terminal output would put color codes in the JSON. */
function plain(): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { ...process.env, NO_COLOR: "1" };
  delete env.GH_FORCE_TTY;
  delete env.CLICOLOR_FORCE;
  return env;
}

function run(
  args: string[],
  input?: string,
  usable: (out: string) => boolean = () => false,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn("gh", args, { env: plain() });
    const out: string[] = [];
    const err: string[] = [];
    child.stdout.setEncoding("utf8").on("data", (c: string) => out.push(c));
    child.stderr.setEncoding("utf8").on("data", (c: string) => err.push(c));
    child.on("error", (error) => {
      reject(
        new Error(
          `Could not run gh (install and authenticate it first): ${error.message}`,
        ),
      );
    });
    child.on("close", (code) => {
      if (code === 0 || usable(out.join(""))) resolve(out.join(""));
      else reject(new Error(err.join("").trim() || `gh ${args[0]} failed`));
    });
    // gh can exit before reading its input; the exit code reports that.
    child.stdin.on("error", () => {});
    child.stdin.end(input ?? "");
  });
}

export async function ghJson(args: string[]): Promise<unknown> {
  return JSON.parse(await run(args)) as unknown;
}

/** Every page of a REST list, as one JSON value per line in any gh version. */
export async function ghList(path: string): Promise<unknown[]> {
  const url = `${path}?per_page=100`;
  const text = await run(["api", "--paginate", url, "--jq", ".[]"]);
  return text
    .split("\n")
    .filter((line) => line.trim() !== "")
    .map((line) => JSON.parse(line) as unknown);
}

function hasResults(out: string): boolean {
  try {
    const body = JSON.parse(out) as { data?: { search?: unknown } | null };
    return Boolean(body.data?.search);
  } catch {
    return false;
  }
}

/**
 * A GraphQL query. gh fails when any part of the answer does, even if the rest
 * is there, so a body with search results is returned for the caller to read.
 */
export function ghGraphql(args: string[], query: string): Promise<string> {
  return run(["api", "graphql", ...args, "-F", "query=@-"], query, hasResults);
}

export async function ghText(args: string[]): Promise<string> {
  return (await run(args)).trim();
}

export async function viewer(): Promise<string> {
  const login = await ghText(["api", "user", "--jq", ".login"]);
  if (login.length === 0) {
    throw new Error("could not determine the authenticated GitHub user");
  }
  return login;
}

/** Canonical casing for a login; classification compares logins exactly. */
export async function resolveLogin(login: string): Promise<string> {
  try {
    return await ghText(["api", `users/${login}`, "--jq", ".login"]);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (!/HTTP 404/.test(message)) throw error;
    throw new Error(`no GitHub user named ${login}`);
  }
}
