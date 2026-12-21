# mutate

Passing tests may check nothing. This skill breaks the lines a branch or pull
request changed, on purpose, and sees whether a test fails. Each break that
survives is reported with the file, the line and the test that is missing.

Ask your agent to "mutate #123", or invoke the skill by name.

It uses [Stryker](https://stryker-mutator.io) for TypeScript and JavaScript,
[mutmut](https://github.com/boxed/mutmut) for Python, and small hand-made
faults where neither fits. It works in a temporary worktree and removes it
afterwards. It doesn't edit your tests or CI unless you ask.

> [!WARNING]
> Mutating a change runs its author's code on your machine. The skill asks
> first when the author is outside the repository.

## What you need

- Git, and the [GitHub CLI](https://cli.github.com) for pull requests.
- Whatever the project needs to run its tests.
- For the line-range script: [Node.js](https://nodejs.org) 22.18 or newer, or
  [Bun](https://bun.sh).

A surviving break is evidence for a [`mergeable`](../mergeable) verdict.

[Skill](SKILL.md)
