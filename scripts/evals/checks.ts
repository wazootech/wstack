// How the parts of a run add up to a score.
import type { Parts } from "./types.ts";

/** mean averages `values`; an empty list is 0. */
export function mean(values: number[]): number {
  return values.reduce((sum, value) => sum + value, 0) / (values.length || 1);
}

/** total weighs every part of a run equally. */
export function total(parts: Parts): number {
  return mean(Object.values(parts));
}
