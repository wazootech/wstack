# Evals

Shows whether a change made a skill better or worse. Runs call models, so run
them locally, never in CI.

```bash
bun run eval kiss              # score the checkout
bun run eval kiss --ref main   # score main's skill on the same cases
bun run eval kiss --save       # update kiss/score.json
```

Other options: `--runs 3`, `--case <name>`, `--model sonnet` and `--out <file>`,
which keeps every output and failure.

## Other agents

`--agent` and `--judge` each take a shell command that reads the prompt on stdin
and prints the reply. The default is `claude -p --safe-mode`, which ignores
installed skills and your instructions. A custom command must do that itself.

## Score

Five parts count equally: word budget, sentence length, AI-writing phrases,
required text, and a checklist that the judge model marks. Scores move between
runs, so compare several.

## Add a case

A case is `<skill>/<name>/` with `input.md` and `case.json`. This repository is
public, so invent the text or take it from here.
