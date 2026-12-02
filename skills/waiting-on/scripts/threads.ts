/** Review threads of one pull request, with whether each is resolved. */
import { ghGraphql } from "./gh.ts";

const THREADS_QUERY = `
query Threads($owner: String!, $name: String!, $number: Int!) {
  repository(owner: $owner, name: $name) {
    pullRequest(number: $number) {
      reviewThreads(last: 50) {
        totalCount
        nodes {
          isResolved path
          comments(last: 20) {
            totalCount
            nodes { author { login } body state createdAt }
          }
        }
      }
    }
  }
}
`;

interface Listed<T> {
  totalCount: number;
  nodes: T[];
}
interface Note {
  author: { login: string } | null;
  body: string;
  state: string;
  createdAt: string;
}
interface RawThread {
  isResolved: boolean;
  path: string;
  comments: Listed<Note>;
}
export type RawThreads = Listed<RawThread>;

export interface Thread {
  resolved: boolean;
  path: string;
  comments: { author: string; body: string; at: string }[];
}

/** Drops the reader's own unsent drafts, which nobody else has seen. */
export function shape(raw: RawThreads) {
  const threads = raw.nodes
    .map((t) => ({
      resolved: t.isResolved,
      path: t.path,
      comments: t.comments.nodes
        .filter((c) => c.state !== "PENDING")
        .map((c) => ({
          author: c.author?.login ?? "unknown",
          body: c.body,
          at: c.createdAt,
        })),
    }))
    .filter((t) => t.comments.length > 0);
  const cut = (l: Listed<unknown>) => l.totalCount - l.nodes.length;
  const omitted = raw.nodes.reduce((n, t) => n + cut(t.comments), cut(raw));
  return { threads, omitted };
}

export async function reviewThreads(
  owner: string,
  name: string,
  number: string,
): Promise<{ threads: Thread[]; omitted: number }> {
  const args = ["-f", `owner=${owner}`, "-f", `name=${name}`];
  const text = await ghGraphql(
    [...args, "-F", `number=${number}`],
    THREADS_QUERY,
  );
  const result = JSON.parse(text) as {
    data: { repository: { pullRequest: { reviewThreads: RawThreads } } };
  };
  return shape(result.data.repository.pullRequest.reviewThreads);
}
