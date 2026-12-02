/** Retries for GitHub's passing server errors. */
import { setTimeout as sleep } from "node:timers/promises";

// A search page that runs too long on GitHub's side comes back as one of these.
const PASSING = /HTTP 50[234]|something went wrong while executing/i;

export async function retrying<T>(
  attempt: (failures: number) => Promise<T>,
  waits: number[] = [1000, 2000, 4000],
): Promise<T> {
  for (const [failures, wait] of waits.entries()) {
    try {
      return await attempt(failures);
    } catch (error) {
      if (!(error instanceof Error) || !PASSING.test(error.message))
        throw error;
      await sleep(wait);
    }
  }
  return attempt(waits.length);
}
