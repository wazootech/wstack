# milestone-run

Works through a planned GitHub milestone. Your agent takes the next unblocked
issue, opens one pull request for it, checks it with
[`mergeable`](../mergeable) and moves on. It stops to ask when it is blocked or
the code does not match the plan.

Ask your agent "run milestone 3", or invoke the skill by name.

It never merges unless you ask. An issue stays blocked while its blocker's pull
request is open, so merge and run it again to continue.

## The milestone it expects

- Tasks in the milestone, each a native sub-issue of one parent issue.
- A milestone description of `Parent: #N`.
- Order set with GitHub's "blocked by" links.
- Settled decisions under `## Decisions` in the parent and task bodies. It adds
  the ones you make during a run.

## What you need

Git and the [GitHub CLI](https://cli.github.com), signed in with write access,
plus whatever the project needs to run its checks.

> [!NOTE]
> New and not yet tried on a real milestone.

[Skill](SKILL.md)
