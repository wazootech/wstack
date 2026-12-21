---
name: milestone-align
description: Turns a goal or parent issue into an agreed plan on GitHub, by asking questions until none remain, then creating a milestone of native sub-issues with "blocked by" links. Plans only. Use when asked to align on a goal, plan a milestone, or break an issue into sub-issues before work starts.
---

# Align a milestone

Settle the plan with the user before any work starts. This skill plans only: do
not implement the tasks. Create or edit nothing on GitHub before step 4 is
approved.

## 1. Read first

Read the goal or parent issue with its comments, the repository's agent rules,
and the code the goal touches. Check the parent's sub-issues and the
repository's milestones, open and closed. Extend an existing plan instead of
making a second one. Never reopen a decision under a `## Decisions` heading
without new evidence.

## 2. Ask until nothing is open

Ask in rounds. Each round holds the questions that can be answered now. Give
each one a recommended answer and the reason. Ask the questions that shape the
design first.

- Look up facts in the code or docs instead of asking.
- When the answer depends on whether something works, run
  [`try-it-and-see`](../try-it-and-see/SKILL.md) if it is installed, or a
  small throwaway experiment.
- Do not treat silence, or an unanswered question, as agreement.
- When the user overrules a recommendation, note both and their reason. Ask for
  the reason if they gave none, but do not argue the choice.

Stop only when no question is left that would change a task.

## 3. Draft the plan

- **Parent issue**: the goal. Draft one if none exists.
- **Tasks**: each small enough for one pull request, with a check that says it
  is done. All in one repository, because a milestone belongs to one.
- **Order**: "task B is blocked by task A", only where B cannot start or pass
  without A. No cycles.
- **Decisions**: a `## Decisions` section. Put goal-wide decisions in the
  parent and task-only ones in the task. One bullet each: what was decided and
  why. For an override:
  `- Use B. Recommended A; the user chose B because <reason>.`

Each task body must make sense to a new session that has not seen this chat.

## 4. Get approval

Show the milestone title, the parent, every task body, the blocked-by list and
the decisions. Say which existing issues you will edit. Wait for a clear yes.
If the plan changes, show it again.

Check the repository's visibility. Keep secrets and private text out of issues.

## 5. Create it

Use the [GitHub CLI](https://cli.github.com). Set `R=repos/<owner>/<repo>`.

An issue has a **number** (`#12`, used in URLs) and a database **id** (a long
integer). Request bodies take the id. `gh issue view --json id` returns neither.
`-F` sends an integer; `-f` sends a string, which the id fields reject.

If there is no parent issue, create it first, with the issue command below
without `-F milestone`.

Create the milestone. It returns its number:

```sh
gh api $R/milestones -f title="<title>" -f description="Parent: #<parent>" --jq .number
```

Create each issue from a body file. This returns its number and id:

```sh
gh api $R/issues -f title="<title>" -F body=@task.md -F milestone=<milestone-number> --jq '"\(.number) \(.id)"'
```

The milestone holds the tasks, not the parent. Its description names the
parent.

Get the id of an existing issue:

```sh
gh api $R/issues/<number> --jq .id
```

Add each task to the parent as a native sub-issue (parent **number**, task
**id**). A parent holds at most 100:

```sh
gh api $R/issues/<parent-number>/sub_issues -F sub_issue_id=<task-id>
```

Add each dependency (blocked task **number**, blocker **id**):

```sh
gh api $R/issues/<blocked-number>/dependencies/blocked_by -F issue_id=<blocker-id>
```

To edit an existing parent, read its body again just before, keep the text, and
add the decisions: `gh issue edit <number> -R <owner>/<repo> --body-file <file>`.

If a call fails, stop and report what exists. Read it before retrying, so you
do not create duplicates. Do not replace native links with task lists in text.

## 6. Check and report

Read it all back and compare it with the approved plan. GitHub silently drops
the milestone if you lack push access.

```sh
gh api --paginate "$R/issues?milestone=<milestone-number>&state=all"
gh api --paginate $R/issues/<parent-number>/sub_issues
gh api --paginate $R/issues/<task-number>/dependencies/blocked_by
```

Report the milestone and parent links, the tasks with no blocker, and any
difference from the plan. Then stop. The work itself is
[milestone-run](../milestone-run/SKILL.md).
