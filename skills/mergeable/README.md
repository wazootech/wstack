# mergeable

Says whether a pull request is ready to merge now, with evidence. A script
checks the repository's merge rules, merges the pull request with the current
default branch in a temporary worktree and runs the configured checks there.
Your agent adds what a script can't judge, such as untested claims and what
merging deploys. The verdict is ready, ready with caveats, waiting, or not
ready.

Ask your agent "can #123 merge?", or invoke the skill by name.

It never merges, approves, pushes or comments unless you ask. The verdict comes
with a merge command pinned to the commit it reviewed, so a later push can't
slip in.

> [!WARNING]
> Checking a pull request runs its author's code on your machine. The script
> refuses to run the checks for an author outside the repository unless you say
> so, and the skill never runs checks that spend money, use secrets or write to
> live systems.

## Config

A repository sets its rules in `.github/mergeable.json`. The file is read from
the base branch, so a pull request can't loosen its own rules. Every key is
optional; a missing file means these defaults:

```json
{
  "minApprovals": 0,
  "requiredReviewers": [],
  "blockingLabels": ["do not merge", "do-not-merge", "wip", "blocked"],
  "maxChangedLines": 400,
  "requiredBodyText": [],
  "protectedPaths": [".github/workflows/", ".github/mergeable.json"],
  "commands": [],
  "levels": {}
}
```

| Rule                | Fails when                                                     | Default |
| :------------------ | :------------------------------------------------------------- | :------ |
| `draft`             | the pull request is a draft                                    | block   |
| `checks`            | a check fails; waits while one runs                            | block   |
| `conflicts`         | GitHub reports a conflict                                      | block   |
| `changesRequested`  | a reviewer's latest opinion is a change request                | block   |
| `approvals`         | fewer than `minApprovals` approve                              | block   |
| `requiredReviewers` | waits until each listed login (bots too) reviewed the head     | block   |
| `unresolvedThreads` | a review thread is unresolved                                  | block   |
| `labels`            | it has one of `blockingLabels`                                 | block   |
| `size`              | added plus deleted lines exceed `maxChangedLines`              | caveat  |
| `requiredBodyText`  | the description lacks some text, such as a template heading    | caveat  |
| `protectedPaths`    | it changes a path starting with one of `protectedPaths`        | caveat  |
| `trialMerge`        | merging into the current base conflicts                        | block   |
| `commands`          | a command fails on the trial merge; left out when none are set | block   |

`levels` sets any rule to `block`, `caveat` or `off`, for example
`{ "size": "block" }`. A failed blocker means not ready, an unfinished one means
waiting, and anything else that did not pass is a caveat. Unknown keys are an
error, so a typo can't quietly loosen a rule.

## What you need

- [Bun](https://bun.sh) 1.4.5 or newer, or [Node.js](https://nodejs.org) 22.18
  or newer. There is nothing else to install.
- Git and the [GitHub CLI](https://cli.github.com), signed in.
- Whatever the project needs to run its own checks.

[Skill](SKILL.md)
