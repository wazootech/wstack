/** Phase two: fetch the whole thread for one shortlisted item. */
import { ghJson, ghList } from "./gh.ts";
import { reviewThreads } from "./threads.ts";
import type { Thread } from "./threads.ts";

interface RestComment {
  user: { login: string } | null;
  body: string;
  created_at: string;
}
interface RestReview {
  user: { login: string } | null;
  body: string;
  state: string;
  submitted_at: string;
}
interface RestIssue {
  user: { login: string } | null;
  title: string;
  html_url: string;
  body: string | null;
  /** Present on pull requests only. */
  pull_request?: unknown;
}

// Enough for the open question without filling an agent's context.
const NEWEST = 100;

export interface Detail {
  key: string;
  title: string;
  url: string;
  author: string;
  body: string;
  comments: { author: string; body: string; at: string }[];
  reviews: { author: string; body: string; state: string; at: string }[];
  threads: Thread[];
  /** Older comments, reviews, and thread comments or threads left out. */
  omitted: number;
}

export const comments = (list: RestComment[]) =>
  list.map((c) => ({
    author: c.user?.login ?? "unknown",
    body: c.body,
    at: c.created_at,
  }));

export async function detail(key: string): Promise<Detail> {
  const parts = /^([\w.-]+)\/([\w.-]+)#(\d+)$/.exec(key);
  if (parts === null) throw new Error("detail expects owner/repo#number");
  const [, owner, name, number] = parts;
  const repo = `repos/${owner}/${name}`;
  const list = (path: string) => ghList(`${repo}/${path}`);
  const issue = (await ghJson([
    "api",
    `${repo}/issues/${number}`,
  ])) as RestIssue;
  const thread = (await list(`issues/${number}/comments`)) as RestComment[];
  let reviews: RestReview[] = [];
  let notes = { threads: [] as Thread[], omitted: 0 };
  // Issues have no pull request endpoints.
  if (issue.pull_request) {
    reviews = (await list(`pulls/${number}/reviews`)) as RestReview[];
    notes = await reviewThreads(owner, name, number);
  }
  return {
    key,
    title: issue.title,
    url: issue.html_url,
    author: issue.user?.login ?? "unknown",
    body: issue.body ?? "",
    comments: comments(thread.slice(-NEWEST)),
    reviews: reviews.slice(-NEWEST).map((r) => ({
      author: r.user?.login ?? "unknown",
      body: r.body,
      state: r.state,
      at: r.submitted_at,
    })),
    threads: notes.threads,
    omitted:
      Math.max(0, thread.length - NEWEST) +
      Math.max(0, reviews.length - NEWEST) +
      notes.omitted,
  };
}
