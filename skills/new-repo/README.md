# new-repo

Sets up a new GitHub repository to your standards before the first feature
lands: starting files, gates, secret scanning and required checks.

Ask your agent to "set up a new repository".

It takes the standards from your project's `AGENTS.md` and copies workflows from
the reference repository they name, pinned to commit ids. It opens a setup pull
request, then reads every setting back and tells you what it could not set.

It asks before it creates a repository, changes visibility or registers it, and
never replaces existing files or settings unasked. A second run changes nothing.

Version 1 is for new or nearly empty repositories, with Bun and TypeScript.

## What you need

- [Bun](https://bun.sh), Git and the [GitHub CLI](https://cli.github.com),
  signed in with admin access.
- A reference repository that already meets your standards.
- A public repository on GitHub's free plan, for secret scanning and branch
  rules.

To narrow the new repository to one way for each thing, follow with
[`one-way`](../one-way).

[Skill](SKILL.md)
