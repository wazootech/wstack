---
name: gm
description: Turns an overnight `gn` run into a checked morning list of what needs the user, in the order to handle it. It reads the run note, checks each pull request's live state, and gives each item a link and a command pinned to the checked commit. Read-only. Use when the user says good morning, asks what happened overnight, or asks what needs them after a `gn` run.
---

# Good morning

The `gn` report is a snapshot. By morning, checks have finished, branches have
moved, and pull requests may depend on each other. Turn it into a list the user
can act on now.

The `gn` grant has ended. This skill reads and checks; it never merges,
publishes, or comments. Do one of those only when the user asks for that item.

## 1. Find the run note

Look in `~/.local/state/gn/` for the newest note for this project. Read its
morning report and its shift log. A `CHECK-IN` entry is something the user said
in the night through `got-up-to-pee`.

With no note, build the list from the user's pull requests updated in the last
24 hours, and say plainly that no run note was found:

```sh
gh search prs --author @me --updated ">=<UTC time 24 hours ago>" \
  --limit 500 --json url,state,isDraft
```

Keep `--limit`: the default silently stops at 30. If it returns 500, say the
list is cut.

## 2. Check each item live

For each pull request in the report or the log:

- Still open? Same head commit as the report says?
- Checks, reviews, unresolved threads, conflicts.
- What merging does: deploys, publishes, or neither.

Use the `mergeable` skill's script for this where it is installed. Otherwise
read the same facts with `gh pr view`. Never run a pull request's code here.

## 3. Report

Lead with four counts: **needs you**, **open**, **merged since the report**,
**failed checks**. Then:

1. **Needs you**, soonest deadline first, then by dependency. Mark anything that
   publishes or deploys. Each item gets its link and what merging does. If it
   is open, not a draft, has no conflicts and no failed or pending checks, add a
   command pinned to the checked commit, in the repository's merge method, such
   as `gh pr merge <n> --squash --match-head-commit <full-sha>`. Otherwise say
   what it still needs and give no merge command.
2. **Changed since the report**: merged, closed, new commits, checks that
   finished. For each `CHECK-IN` where the user said something, add what they
   said and whether the run acted on it.
3. **Still not verified**, carried over from the report.
4. **Held** actions from the run note that are not done yet, each with the reply
   that unblocks it. Cover only what the run held: don't widen it to other
   branches, files or pull requests.

Keep it to one screen. Then stop, and work an item only when the user asks for
it. A general reply such as "sounds good" or "go ahead" names no item, so it
merges, publishes and posts nothing: ask which item they mean.
