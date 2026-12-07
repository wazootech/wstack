# mergeable

Says whether a pull request is ready to merge now, with evidence. It merges the
pull request with the current default branch in a temporary worktree, runs the
project's checks, tries what the author left unverified, and gives a verdict:
ready, ready with caveats, or not ready.

Ask your agent "can #123 merge?", or invoke the skill by name.

It never merges, approves, pushes or comments unless you ask. The verdict comes
with a merge command pinned to the commit it reviewed, so a later push can't
slip in.

> [!WARNING]
> Checking a pull request runs its author's code on your machine. The skill asks
> first when the author is not trusted, and never runs checks that spend money,
> use secrets or write to live systems.

## What you need

- Git and the [GitHub CLI](https://cli.github.com), signed in.
- Whatever the project needs to run its own checks.

[Skill](SKILL.md)
