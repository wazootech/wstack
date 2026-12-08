/**
 * mergeable collector. Reads a pull request and the base branch's
 * `.github/mergeable.json`, optionally trial-merges, and prints JSON.
 * It never writes to GitHub.
 *
 * Usage: mergeable.ts <owner/repo#n | PR URL> [--trial <checkout> [--run [--trust]]]
 */
import process from "node:process";
import { parseArgs } from "./args.ts";
import { readConfig, readFacts } from "./facts.ts";
import { evaluate, verdict } from "./rules.ts";
import { trial } from "./trial.ts";
import type { Trial } from "./types.ts";

function main(): void {
  const args = parseArgs(process.argv.slice(2));
  const facts = readFacts(args.repo, args.number);
  const config = readConfig(args.repo, facts.base);
  if (args.run && !facts.trusted && !args.trust) {
    throw new Error(
      `${facts.author} is not an owner, member or collaborator; ` +
        "running their code needs the user's go-ahead and --trust",
    );
  }
  let result: Trial | undefined;
  if (args.trialDir !== undefined) {
    result = trial(args.trialDir, facts, config.commands, args.run);
  }
  const rules = evaluate(facts, config, result);
  const report = {
    pullRequest: `${facts.repo}#${facts.number}`,
    head: facts.head,
    base: facts.base,
    author: facts.author,
    trustedAuthor: facts.trusted,
    verdict: verdict(rules),
    rules,
    commands: result?.commands ?? [],
    config,
  };
  console.log(JSON.stringify(report, null, 2));
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
