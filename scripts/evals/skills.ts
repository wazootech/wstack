// The skills that have an eval. A new one needs an entry here and cases in
// evals/<skill>/.
import { kiss } from "./kiss.ts";
import type { SkillEval } from "./types.ts";
import { writingInterview } from "./writing-interview.ts";

const EVALS = new Map<string, SkillEval>([
  ["kiss", kiss],
  ["writing-interview", writingInterview],
]);

/** skillEval finds the eval of `skill`. */
export function skillEval(skill: string): SkillEval {
  const found = EVALS.get(skill);
  if (!found) {
    throw new Error(`no eval for ${skill} in scripts/evals/skills.ts`);
  }
  return found;
}
