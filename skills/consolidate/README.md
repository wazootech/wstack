# consolidate

Turns many agent sessions into few: it finds the ones that overlap, proposes a
lead for each, hands off loose ends and says which are safe to close. It waits
for your go-ahead before asking sessions for status, and again before handing
off. It never closes a session itself.

Ask your agent to "consolidate my sessions", or invoke the skill by name.

## What helps

- A way to list live sessions and send them messages. Without messaging, it
  gives you each message to paste.
- [GitHub CLI](https://cli.github.com) and Git, to check claims.
- A workspace health check, such as
  [`wspace`](https://github.com/wazootech/workspace-cli), for the last step.

[Skill](SKILL.md)
