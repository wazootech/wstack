/** Command-line arguments for the mergeable collector. */

/** Args is the command line of the mergeable collector. */
export interface Args {
  repo: string;
  number: number;
  /** A local checkout of the repository, for the trial merge. */
  trialDir?: string;
  /** Run the configured commands on the trial merge. */
  run: boolean;
  /** The user vouched for an author the repository does not list. */
  trust: boolean;
}

const URL = /^https:\/\/github\.com\/([\w.-]+\/[\w.-]+)\/pull\/(\d+)\/?$/;
const SHORT = /^([\w.-]+\/[\w.-]+)#(\d+)$/;

function target(value: string): { repo: string; number: number } {
  const m = URL.exec(value) ?? SHORT.exec(value);
  if (m === null) {
    throw new Error(
      `expected owner/repo#number or a pull request URL, not ${value}`,
    );
  }
  return { repo: m[1], number: Number(m[2]) };
}

/** parseArgs reads the command line, and fails on anything it does not know. */
export function parseArgs(argv: string[]): Args {
  const rest = [...argv];
  const take = (flag: string): boolean => {
    const i = rest.indexOf(flag);
    if (i !== -1) rest.splice(i, 1);
    return i !== -1;
  };
  let trialDir: string | undefined;
  const at = rest.indexOf("--trial");
  if (at !== -1) {
    trialDir = rest[at + 1];
    if (trialDir === undefined || trialDir.startsWith("--")) {
      throw new Error("--trial expects the path of a local checkout");
    }
    rest.splice(at, 2);
  }
  const run = take("--run");
  const trust = take("--trust");
  const unknown = rest.find((a) => a.startsWith("--"));
  if (unknown !== undefined) throw new Error(`unknown option ${unknown}`);
  if (rest.length !== 1) throw new Error("expected one pull request");
  if (run && trialDir === undefined) throw new Error("--run needs --trial");
  return { ...target(rest[0]), trialDir, run, trust };
}
