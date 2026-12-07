---
name: mergeable
description: Says whether a pull request is ready to merge now, with evidence. It merges the pull request with the current default branch in a temporary worktree, runs the project's checks, tries what the author left unverified, reads the diff, and gives a verdict (ready, ready with caveats, or not ready) with a merge command pinned to the reviewed commit. Use when asked "can this merge?", "is this PR ready?", "is it safe to merge?", "mergeable?", or before merging someone's pull request.
---

# Mergeable

Goal: one verdict on one pull request, backed by evidence, for one commit. A
green check and the host's "mergeable" flag are inputs, not the answer.

This skill reads and runs. It never merges, approves, pushes, or comments unless
the user asks for that action.

## 1. Read the pull request

With the GitHub CLI (`gh pr view <n> --json ...`) or your host's equivalent,
note:

- Draft state, head commit, base branch and its current commit.
- Checks and their results; reviews and unresolved threads.
- Automated code review bots. If the repository normally gets one and it has
  not posted on this head commit, the verdict is at best "ready with caveats":
  wait for it. Its change requests count like any reviewer's.
- The description: what it claims, what it says was not verified, and any
  merge order or dependents it names.
- Its author, and whether the project trusts them.

Record the head commit. The verdict applies to that commit only.

## 2. Decide what is safe to run

Running a pull request runs its author's code. Ask the user first when the
author is outside the project or new to it.

List, and never run, any check that spends money, uses secrets, or writes to a
live system (deploys, publishes, production or shared databases). Name it in the
report as not checked, and say why.

## 3. Trial merge

In a temporary worktree outside the main checkout:

```sh
git fetch origin <base> pull/<n>/head
git worktree add --detach <tmp> origin/<base>
git -C <tmp> merge --no-ff --no-edit <head-sha>
```

Merge the head commit recorded in step 1, not `FETCH_HEAD`: each worktree has
its own `FETCH_HEAD`, so the new one cannot see the fetch.

A conflict is a finding: list the files, and stop at "not ready" unless the user
wants more. Otherwise run the project's own checks, as its `AGENTS.md`,
`README.md`, or CI config names them (format, lint, type check, tests). A
failure that appears only after the merge with the current base is the main
thing this step exists to catch; say so when it happens.

## 4. Check what the author did not

- Try each item the description lists as not verified, where step 2 allows it.
- Where the change can be run, compare behavior on the base and on the merge.
- Read the diff for defects. For depth, use a code review skill if one is
  installed; this skill answers "can it merge now?", not "is the code good?".

## 5. Find what merging does

- Does merging deploy or publish? Look at the CI workflows that run on the
  default branch, and at version bumps. Name the environment or package.
- What must merge first, and what depends on this? Read the description, linked
  issues, and the project's rules for cross-repository changes.
- Who may merge it? Follow the project's merge rules; never assume the agent
  may.

## 6. Report

Lead with the verdict:

- **Ready**: the trial merge passes and nothing is left that needs the user.
- **Ready with caveats**: it can merge, but name each caveat and who owns it.
- **Not ready**: name each blocker and what would clear it.

Then give, briefly:

1. The commit reviewed, and the evidence (each check and its result).
2. What merging deploys or publishes, and what must merge first.
3. What was not checked, and why.
4. A merge command pinned to the reviewed commit, using the project's merge
   method, for example
   `gh pr merge <n> --squash --match-head-commit <sha>`.

Offer to post the verdict as a comment. Post it only when the user says so.

## 7. Clean up

Remove the temporary worktree (`git worktree remove --force <tmp>`) and any
branch it created. If removal fails, name the leftover path.

A new push makes the verdict stale. If the head commit changes before the user
merges, say so and offer to run again.
