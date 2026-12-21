// Reads the judge's reply.

/** Verdict is the judge's answer to one checklist statement. */
export interface Verdict {
  pass: boolean;
  why: string;
}

/** parseVerdicts reads the judge's reply, which must answer every statement. */
export function parseVerdicts(reply: string, count: number): Verdict[] {
  const json = /\{[\s\S]*\}/.exec(reply)?.[0] ?? "{}";
  const { results } = JSON.parse(json) as { results?: unknown };
  if (!Array.isArray(results) || results.length !== count) {
    throw new Error(`judge did not answer ${count} statements: ${reply}`);
  }
  return results.map((entry: Partial<Verdict> | null) => {
    if (typeof entry?.pass !== "boolean") {
      throw new Error(`judge gave no pass or fail: ${reply}`);
    }
    return { pass: entry.pass, why: String(entry.why ?? "") };
  });
}
