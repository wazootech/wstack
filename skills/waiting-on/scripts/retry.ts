/** Retries for GitHub's passing server errors. */
import { setTimeout as sleep } from "node:timers/promises";

// A search page that runs too long on GitHub's side comes back as one of these.
const PASSING = /HTTP 50[234]/;

export async function retrying<T>(
  attempt: () => Promise<T>,
  waits: number[] = [1000, 4000],
): Promise<T> {
  for (const wait of waits) {
    try {
      return await attempt();
    } catch (error) {
      if (!(error instanceof Error) || !PASSING.test(error.message))
        throw error;
      await sleep(wait);
    }
  }
  return attempt();
}
