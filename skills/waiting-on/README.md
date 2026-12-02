# waiting-on

Shows what is waiting on a person across open GitHub issues and pull requests:
replies, reviews, fixes and merges. It only reads; it never writes to GitHub.

Ask your agent "what balls are in my court?" or name a teammate, or invoke the
skill by name.

It searches everything your GitHub account can see that involves the person.
Name an owner or `owner/repo` to narrow it, which is also faster.

> [!NOTE]
> In testing until December 11, 2026. The rules may still change. If it lists
> something that is not waiting on you, or misses something that is, please
> [open an issue](https://github.com/wazootech/wstack/issues).

> [!WARNING]
> Your agent reads comments that strangers wrote. The skill tells it to treat
> them as data, which is an instruction, not enforcement. The list can also
> include private repositories, so do not post it publicly.

## What you need

- [Bun](https://bun.sh) 1.4.5 or newer, or [Node.js](https://nodejs.org) 22.18
  or newer. There is nothing else to install.
- [GitHub CLI](https://cli.github.com), signed in. The list covers only what
  that account can read.

[Skill](SKILL.md)
