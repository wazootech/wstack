# gm

The morning follow-up to [`gn`](../gn). It combines last night's run notes,
checks each pull request's live state, and lists what needs you, in the order to
handle it. What an agent can do without you is listed apart. Each item comes with a link and a merge command pinned to the commit it
checked.

Say "good morning" to your agent, or invoke the skill by name.

It only reads. It merges, publishes or comments only when you ask for that item.

## What you need

- [GitHub CLI](https://cli.github.com), signed in.
- A `gn` run note in `~/.local/state/gn/`. Without one, it lists your pull
  requests updated in the last day and says so.
- Optional: [`mergeable`](../mergeable), for a full check of each pull request.

[Skill](SKILL.md)
