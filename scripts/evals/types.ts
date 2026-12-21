// Shared shapes of the skill evals.

/** Rules is a case's case.json: what a good output must satisfy. */
export interface Rules {
  /** The most words the output may have. */
  maxWords: number;
  /** 20 for instructions, 25 for descriptions. */
  maxSentenceWords: number;
  /** Text that must appear unchanged: commands, links, numbers. */
  mustInclude: string[];
  /** Statements a model judges as true or false of the output. */
  checklist: string[];
}

/** EvalCase is one folder under evals/<skill>/. */
export interface EvalCase {
  name: string;
  input: string;
  rules: Rules;
}

/** Parts are a run's scores from 0 to 1, one per kind of check. */
export interface Parts {
  length: number;
  sentences: number;
  phrases: number;
  include: number;
  checklist: number;
}

/** Result is one run of one case. */
export interface Result {
  name: string;
  run: number;
  parts: Parts;
  score: number;
  words: number;
  output: string;
  /** What failed, for a person to read. */
  failures: string[];
}

/** Summary is what an eval run says about a skill. */
export interface Summary {
  score: number;
  /** The skill's score in each run, which shows how much results move. */
  runs: number[];
  parts: Parts;
  /** Output words as a share of input words. */
  wordRatio: number;
  cases: Record<string, number>;
}

/**
 * Saved is a Summary with what produced it, as committed in
 * evals/<skill>/score.json, so two scores can be compared.
 */
export interface Saved extends Summary {
  skillHash: string;
  casesHash: string;
  agent: string;
  judge: string;
}
