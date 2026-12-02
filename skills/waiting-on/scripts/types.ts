/** Shared shapes for the read-only `waiting-on` collector. */

export interface Actor {
  login: string;
  __typename: string;
}

/** Thumbs-up reactions only; no other reaction acknowledges anything. */
export interface Thumbs {
  nodes: { user: { login: string } | null }[];
}

export interface Commit {
  oid: string;
}

export interface CommentNode {
  author: Actor | null;
  body: string;
  createdAt: string;
  /** Review thread comments only. */
  state?: string;
  publishedAt?: string | null;
  submittedAt?: string | null;
  /** Thread comments: the review they were sent in, for its head. */
  pullRequestReview?: { commit: Commit | null } | null;
  commit?: undefined;
  thumbs?: Thumbs;
}

export interface ReviewNode {
  author: Actor | null;
  body: string;
  state: string;
  createdAt: string;
  publishedAt?: string | null;
  submittedAt?: string | null;
  commit?: Commit | null;
  pullRequestReview?: undefined;
  thumbs?: Thumbs;
}

export interface ReviewRequestNode {
  /** Empty for a team: naming it would need another token scope. */
  requestedReviewer: { login?: string } | null;
}

export interface ReviewThreadNode {
  isResolved: boolean;
  comments: { nodes: CommentNode[] };
  /** The last comment again, with its reactions. */
  tail?: { nodes: { thumbs?: Thumbs }[] };
}

export interface RequestEvent {
  createdAt: string;
  actor?: { login: string } | null;
  requestedReviewer: { login?: string } | null;
}

export interface Item {
  __typename: "Issue" | "PullRequest";
  number: number;
  title: string;
  /** The description, and the thumbs-up reactions on it. */
  body?: string;
  thumbs?: Thumbs;
  url: string;
  createdAt: string;
  updatedAt: string;
  closed: boolean;
  merged?: boolean;
  isDraft?: boolean;
  mergeable?: string | null;
  repository: {
    nameWithOwner: string;
    isArchived: boolean;
    /** What the authenticated account may do, whoever the search is about. */
    viewerPermission?: string | null;
  };
  author: Actor | null;
  assignees: { nodes: { login: string }[] };
  comments: { nodes: CommentNode[] };
  reviews?: { nodes: ReviewNode[] };
  latestOpinionatedReviews?: { nodes: ReviewNode[] };
  reviewRequests?: { nodes: ReviewRequestNode[] };
  reviewThreads?: { nodes: ReviewThreadNode[] };
  isInMergeQueue?: boolean;
  /** Null when the branch requires no review. */
  reviewDecision?: string | null;
  statusCheckRollup?: { state: string } | null;
  headRefOid?: string;
  /** The head commit only. */
  commits?: { nodes: { commit: { committedDate: string } }[] };
  /** Review request events, oldest first. */
  requests?: { nodes: RequestEvent[] };
}

export interface SearchPage {
  /** All matches, including any past the 1000 GitHub will return. */
  issueCount: number;
  nodes: (Item | null)[];
  pageInfo: { hasNextPage: boolean; endCursor: string | null };
}

export type Move = "Fix" | "Reply" | "Review" | "Merge" | "Assigned";

/** Single source of truth for precedence and counts; mirrored in SKILL.md. */
export const MOVES: Move[] = ["Fix", "Reply", "Review", "Merge", "Assigned"];

export interface Ball {
  key: string;
  kind: "issue" | "pr";
  move: Move;
  secondary: Move[];
  title: string;
  url: string;
  repo: string;
  number: number;
  who: string;
  since: string;
  evidence: string;
}
