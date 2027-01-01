# Evals

Shows whether a change made a skill better or worse. Runs call models, so run
them locally, never in CI.

```bash
bun run eval kiss              # score the checkout
bun run eval kiss --ref main   # score main's skill on the same cases
bun run eval kiss --save       # update kiss/score.json
bun run eval kiss --baseline   # score a one-line instruction, without the skill
```

Other options: `--runs 3`, `--case <name>`, `--model sonnet` and `--out <file>`,
which keeps every output and failure.

`--baseline` puts the skill's baseline instruction where `SKILL.md` would go, to
show what the skill adds. It cannot be combined with `--save` or `--ref`.

## Other agents

`--agent` and `--judge` each take a shell command that reads the prompt on stdin
and prints the reply. The default is `claude -p --safe-mode`, which ignores
installed skills and your instructions. A custom command must do that itself.

## Score

Each skill sets its own checks. For `kiss`, five parts count equally: word
budget, sentence length, AI-writing phrases, required text, and a checklist that
the judge model marks.

`writing-interview` cases score the outline step. Two parts count equally: the
share of outline lines that are in the notes, and the judge's checklist. An
empty outline scores 0. A case with `"step": "question"` scores the next round of
the interview instead, on the checklist alone. Its `baseline` replaces the
skill's baseline instruction. Scores move between runs, so compare several.

- `groups` scores the cases marked `"hard": true` apart from the `standard` ones.
- `failed` says, for each case, how many runs failed each check. A check that is
  not listed passed in every run.

## Add a skill

Give it a writer prompt, a judge prompt, script checks and a baseline
instruction in `scripts/evals/<skill>.ts`, like
[kiss.ts](../scripts/evals/kiss.ts). Add it to `scripts/evals/skills.ts`.

## Add a case

A case is `<skill>/<name>/` with `input.md` and `case.json`. This repository is
public, so invent the text or take it from here.

A new case must measure something: with `--baseline --runs 3`, the same check
must fail in at least 2 of the 3 runs. Decide on the baseline result alone, not
on how the skill scores.
