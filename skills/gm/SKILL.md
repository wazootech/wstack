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

Look in `~/.local/state/gn/` for every note for this project from the last
night a run was made. Several sessions may have run that night, each with its
own note. Read the morning report and the shift log of each. A `CHECK-IN` entry
is something the user said in the night through `got-up-to-pee`.

Combine them into one report, and name the notes it covers. List an item that
appears in several notes once. Where two notes disagree, such as one asking to
release now and the other to wait, show it as one decision with both sides and
your recommendation. A log entry newer than the report wins over it, so leave
out what was settled since. If a note has no morning report, say that its run
may still be going.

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

1. **Needs you**, soonest deadline first, then by dependency. Include only what
   needs the user's judgment, account, or approval, and recommend an answer for
   each. Anything held, or that merges, publishes, deploys, spends money,
   touches secrets, or messages someone, belongs here. Mark anything that
   publishes or deploys. Each item gets its link and what merging does. If it
   is ready now, add a command pinned to the checked commit, in the repository's
   merge method, such as
   `gh pr merge <n> --squash --match-head-commit <full-sha>`. Ready means open,
   not a draft, no conflicts, no failed or pending checks, no missing required
   review, and nothing it must wait for. Otherwise say what it still needs and
   give no merge command. Put what waits on another person on one line after
   this list, with their name.
2. **I can do these**: reversible leftovers that need no decision, such as
   updating a branch or checking a deployed page. Offer to start them.
3. **Changed since the report**: merged, closed, new commits, checks that
   finished. For each `CHECK-IN` where the user said something, add what they
   said and whether the run acted on it.
4. **Still not verified**, carried over from the report.
5. **Held** actions from the run notes that are not done yet and not listed
   above, each with the reply that unblocks it. Cover only what the run held:
   don't widen it to other branches, files or pull requests.

Keep it to one screen. Then stop, and work an item only when the user asks for
it. A general reply such as "sounds good" or "go ahead" starts at most the
**I can do these** group. It names no item under **Needs you**, so it merges,
publishes and posts nothing: ask which of those they mean.
