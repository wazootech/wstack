// Shared shapes of the skill evals.

/** Rules is what every case.json holds, whatever the skill. */
export interface Rules {
  /** Statements a model judges as true or false of the output. */
  checklist: string[];
  /** Puts the case in the `hard` group, which is also scored on its own. */
  hard?: boolean;
  /** Replaces the skill's baseline instruction, for a case with another task. */
  baseline?: string;
}

/** EvalCase is one folder under evals/<skill>/. */
export interface EvalCase<R extends Rules = Rules> {
  name: string;
  input: string;
  rules: R;
}

/** ParseRules reads the case.json at `where`. */
export type ParseRules<R extends Rules> = (json: string, where: string) => R;

/** Parts are a run's scores from 0 to 1, one per kind of check. */
export type Parts = Record<string, number>;

/** Failure is one check that a run failed. */
export interface Failure {
  /** The check's name, the same in every run. */
  check: string;
  /** What happened this time, for a person to read. */
  detail: string;
}

/** Checked is what a skill's script checks found in one output. */
export interface Checked {
  parts: Parts;
  failures: Failure[];
  /** The output is worth nothing, so the run scores 0 whatever its parts. */
  zero?: boolean;
}

/** SkillEval is what one skill brings to the runner. */
export interface SkillEval<R extends Rules = Rules> {
  /** The instruction `--baseline` puts in place of SKILL.md. */
  baseline: string;
  /** Reads a case.json and fails on a missing or mistyped field. */
  parseRules(json: string, where: string): R;
  /** Asks the agent under test to do the skill's task on `input`. */
  writePrompt(instructions: string, input: string, rules: R): string;
  /** Asks the judge which statements of `rules.checklist` are true. */
  judgePrompt(input: string, output: string, rules: R): string;
  /** Runs every check that needs no model. */
  check(output: string, rules: R, input: string): Checked;
}

/** Result is one run of one case. */
export interface Result {
  name: string;
  run: number;
  parts: Parts;
  score: number;
  words: number;
  output: string;
  failures: Failure[];
}

/** Summary is what an eval run says about a skill. */
export interface Summary {
  score: number;
  /** The score in each run, which shows how much results move. */
  runs: number[];
  /** The score of the `hard` cases and of the others, if there are any. */
  groups: { standard?: number; hard?: number };
  parts: Parts;
  /** Output words as a share of input words. */
  wordRatio: number;
  cases: Record<string, number>;
  /** Per case, how many runs failed each check. An unlisted check passed. */
  failed: Record<string, Record<string, number>>;
}

/**
 * Saved is a Summary with what produced it, as committed in
 * evals/<skill>/score.json, so two scores can be compared.
 */
export interface Saved extends Summary {
  /** The fingerprint of SKILL.md, or of the baseline instruction. */
  skillHash: string;
  casesHash: string;
  agent: string;
  judge: string;
}
