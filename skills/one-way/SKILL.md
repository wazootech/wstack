---
name: one-way
description: Audits a repository for competing ways to do the same thing, such as two ways to define types, import a library or write tests, counts each, and proposes one per case with a lint rule that enforces it. Use when asked to make a codebase consistent, narrow it to one right way, stop style drift between agents, or decide which idioms lint should enforce. Reports first and changes nothing until asked.
---

# One way

Find where a repository does one thing in several ways. Recommend one way for
each, and let a tool enforce it. The maintainer decides. Change no files until
they ask.

## 1. Read what is already decided

- The formatter, linter and type checker configs, and the CI workflow.
- `AGENTS.md`, contributing docs and style guides.
- A sample of the code from each main folder, tests included.

Note which checks CI runs and fails on. A rule that only warns, or that CI
skips, decides nothing.

## 2. Find competing idioms

Look for two or more ways to do one job. Common cases:

- Types: `interface` or `type`, `T[]` or `Array<T>`.
- Functions: declarations or arrow functions.
- Modules: default or named exports, relative or alias paths.
- Libraries: two packages for dates, HTTP, validation or tests. Read the
  dependency list.
- Errors: exceptions or result values, custom classes or plain errors.
- Async: `await` or `.then`.
- Tests: file names, folders, `test` or `it`, ways to fake a dependency.
- Helpers: one small job, such as an object check, written more than once,
  maybe under different names. Compare what each copy accepts.
- Project: how to read configuration, log and run scripts.

Skip what the formatter already settles.

## 3. Count each way

Count uses, not impressions. Leave out generated and vendored code.

- **Text search** for idioms with a fixed shape:

  ```bash
  git grep -ohE '^(export )?(interface|type) [A-Z]' -- '*.ts' \
    | sed 's/^export //; s/ .$//' | sort | uniq -c
  git grep -cE '<pattern>' -- '*.ts'   # matching lines per file
  ```

- **The linter**, when a rule exists. Run it once for each option. The option
  with fewer violations is the one the code leans to. For example, with ESLint:

  ```bash
  npx eslint . --rule 'func-style: [error, declaration]'
  npx eslint . --rule 'func-style: [error, expression]'
  ```

  Ruff counts violations per rule with `ruff check --select <code> --statistics`.

- **Syntax search** (for example, [ast-grep](https://ast-grep.github.io)) when
  text search would match comments or strings.

Check a few hits by hand before you trust a count. Then see which way newer code
goes, because a migration may be under way. For each way, subtract the lines
removed (`-`) from the lines added (`+`). Added lines alone include edits and
moves.

```bash
git log --since='6 months ago' --format= -p -- '*.ts' \
  | grep -E '^[+-].*<pattern>' | cut -c1 | sort | uniq -c
```

## 4. Recommend one per case

Start from, in order: what the repository already says, where newer code goes,
the majority, then what the language or framework recommends. Say when it is
only taste. Two ways that do different jobs are not competing; say so and drop
the case.

## 5. Choose how to enforce it

1. A setting in the linter, formatter or type checker the repository already
   has. Examples:
   - `consistent-type-definitions` and `array-type` (typescript-eslint, or
     `typescript/…` in Oxlint).
   - `func-style` and `no-restricted-imports` (ESLint and Oxlint). The second
     bans the library or path that lost.
   - `lint.flake8-tidy-imports.banned-api` (Ruff, rule `TID251`).
1. A new plugin or small check, only if the case is worth its upkeep.
1. A line in `AGENTS.md`, only when no tool can check the choice.

Confirm each rule and option in the docs of the installed version. Try every
rule you propose, with its options, and report how many violations it finds.
Pass it on the command line (`eslint --rule`), or write a trial config in a
temporary folder outside the repository (`oxlint -c <file>`). Neither changes
the repository. If you can't run it, write "not measured", not a search count.

A rule that finds nothing may not be running. For example, Oxlint exits 0 with
no message when the rule's plugin is off. Before you report 0, check that the
same setup fails on a small bad example.

If old code breaks a new rule, don't rewrite it in bulk. Propose a way to block
new violations only: a list of exempt files that only shrinks, or the linter's
baseline (for example, ESLint's `--suppress-rule`).

## Report

For each case, most used first:

- The ways, each with its count and a link to one file and line. Pin links to a
  commit.
- The recommendation and the reason.
- The exact config change or `AGENTS.md` line, and the violations left.

Then list what you skipped and what you could not count, and ask the maintainer
to accept, change or reject each case. Apply only what they accept, when they
ask. Offer to record rejected cases in `AGENTS.md`, so a later run doesn't
raise them again.

## When not to use

- The repository has no formatter, linter or CI yet. Set those up first.
- The task is to fix or refactor particular code.
