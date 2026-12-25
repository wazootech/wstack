# holiday

Take the day off. Your agent works through a list you agree on, and keeps going
until you're back.

It is [`gn`](../gn) for a whole day, with the same limits:

|                    | `gn`                      | `holiday`                                                           |
| ------------------ | ------------------------- | ------------------------------------------------------------------- |
| Works on           | One goal                  | A list, in order                                                    |
| When that is done  | Stops                     | Watches what it finished, about hourly                              |
| If you send a text | Ends                      | Answers and keeps working                                           |
| Ends               | When you're back, or 9:00 | When you say you're back, or at your return time (20:00 by default) |

> [!CAUTION]
> Like `gn`, this can let an agent **merge code and publish releases while
> you're away**, and for longer. Read [the skill](SKILL.md) and
> [the limits in `gn`](../gn#limits) first.

## Use

Invoke it the way your agent runs skills, for example:

```text
/holiday until 8pm. Fix the flaky tests, then update the docs.
/holiday until tomorrow 9am. Work through my open pull requests. Do not publish.
```

It asks its questions once, before you leave. Say "I'm back" to end it, and
[`gm`](../gm) turns its run note into a checked list of what needs you.

## What you need

- `gn`, installed next to it. `holiday` reads its rules from there.
- A loop, goal or scheduled task in your agent. Without one, the work stops when
  the session does.
- A computer that stays awake and signed in.

> [!NOTE]
> New and not yet proven on a full day. A long run uses your plan or API
> credits, and nothing here caps that.

[Skill](SKILL.md)
