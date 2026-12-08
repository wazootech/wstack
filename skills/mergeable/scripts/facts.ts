/** Reads one pull request and its base-branch config from GitHub. */
import { CONFIG_PATH, defaults, parseConfig } from "./config.ts";
import { graphql, run } from "./exec.ts";
import type { Check, Config, Facts, Review } from "./types.ts";

const QUERY = `query($owner:String!,$name:String!,$number:Int!){
repository(owner:$owner,name:$name){pullRequest(number:$number){
isDraft headRefOid baseRefName mergeable additions deletions body
authorAssociation author{login}
labels(first:50){nodes{name}}
files(first:100){totalCount nodes{path}}
latestOpinionatedReviews(first:100){nodes{author{login} state commit{oid}}}
latestReviews(first:100){nodes{author{login} state commit{oid}}}
reviewThreads(first:100){nodes{isResolved}}
commits(last:1){nodes{commit{statusCheckRollup{contexts(first:100){nodes{
__typename ...on CheckRun{name status conclusion} ...on StatusContext{context state}}}}}}}
}}}`;

const TRUSTED = ["OWNER", "MEMBER", "COLLABORATOR"];
const PASSED = ["SUCCESS", "NEUTRAL", "SKIPPED"];

interface Raw {
  [key: string]: unknown;
}
const nodes = (v: unknown): Raw[] => (v as { nodes?: Raw[] })?.nodes ?? [];
const author = (r: Raw): string =>
  (r.author as { login?: string } | null)?.login ?? "ghost";

function reviews(v: unknown): Review[] {
  return nodes(v).map((r) => ({
    login: author(r),
    state: String(r.state),
    commit: (r.commit as { oid?: string } | null)?.oid ?? "",
  }));
}

/** toCheck reduces a check run or commit status to pass, fail or pending. */
export function toCheck(n: Raw): Check {
  if (n.__typename === "CheckRun") {
    const done = n.status === "COMPLETED";
    const state = !done
      ? "pending"
      : PASSED.includes(String(n.conclusion))
        ? "pass"
        : "fail";
    return { name: String(n.name), state };
  }
  const s = String(n.state);
  const state =
    s === "SUCCESS"
      ? "pass"
      : ["PENDING", "EXPECTED"].includes(s)
        ? "pending"
        : "fail";
  return { name: String(n.context), state };
}

/** toFacts turns a GraphQL pull request into facts. */
export function toFacts(repo: string, number: number, pr: Raw): Facts {
  const files = pr.files as { totalCount: number };
  const commit = nodes(pr.commits)[0]?.commit as Raw | undefined;
  const rollup = commit?.statusCheckRollup as Raw | null | undefined;
  return {
    repo,
    number,
    draft: pr.isDraft === true,
    head: String(pr.headRefOid),
    base: String(pr.baseRefName),
    mergeable: String(pr.mergeable),
    labels: nodes(pr.labels).map((l) => String(l.name)),
    changedLines: Number(pr.additions) + Number(pr.deletions),
    body: String(pr.body ?? ""),
    author: author(pr),
    trusted: TRUSTED.includes(String(pr.authorAssociation)),
    files: nodes(pr.files).map((f) => String(f.path)),
    filesComplete: files.totalCount <= nodes(pr.files).length,
    opinions: reviews(pr.latestOpinionatedReviews),
    latest: reviews(pr.latestReviews),
    unresolvedThreads: nodes(pr.reviewThreads).filter((t) => !t.isResolved)
      .length,
    checks: nodes(rollup?.contexts).map(toCheck),
  };
}

/** readFacts reads one pull request from GitHub. */
export function readFacts(repo: string, number: number): Facts {
  const [owner, name] = repo.split("/");
  const body = graphql(QUERY, { owner, name, number: String(number) }) as {
    data?: { repository?: { pullRequest?: Raw | null } | null };
  };
  const pr = body.data?.repository?.pullRequest;
  if (!pr) throw new Error(`no pull request ${repo}#${number}`);
  return toFacts(repo, number, pr);
}

/**
 * readConfig reads the base branch's config, so a pull request cannot loosen
 * its own rules.
 */
export function readConfig(repo: string, base: string): Config {
  const path = `repos/${repo}/contents/${CONFIG_PATH}?ref=${encodeURIComponent(base)}`;
  const r = run("gh", [
    "api",
    path,
    "-H",
    "Accept: application/vnd.github.raw",
  ]);
  if (!r.ok) {
    if (/HTTP 404/.test(r.err)) return defaults();
    throw new Error(r.err.trim() || `could not read ${CONFIG_PATH}`);
  }
  return parseConfig(JSON.parse(r.out) as unknown);
}
