/** Shortlist order: what to look at first. Move precedence is separate. */
import type { Ball, Move } from "./types.ts";

const YEAR_MS = 365 * 24 * 60 * 60 * 1000;

/**
 * Waiting for over a year. Oldest first would otherwise open a search across
 * someone's whole history with things everyone has forgotten.
 */
export function isStale(ball: Ball, now = Date.now()): boolean {
  return ball.move !== "Assigned" && now - Date.parse(ball.since) > YEAR_MS;
}

function tier(ball: Ball, now: number): number {
  const moves: Move[] = [ball.move, ...ball.secondary];
  if (isStale(ball, now)) return 3;
  if (moves.includes("Merge")) return 0; // ready to merge
  if (moves.includes("Reply") || moves.includes("Review")) return 1; // waiting
  if (moves.includes("Fix")) return 2;
  return 4; // nothing but an assignment
}

/** Tier first, then the longest wait. */
export function byPriority(now = Date.now()) {
  return (a: Ball, b: Ball): number =>
    tier(a, now) - tier(b, now) || a.since.localeCompare(b.since);
}
