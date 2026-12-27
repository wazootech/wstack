# gn

Hand your agent a goal before bed. It asks its questions while you're awake,
works through the night and leaves a one-screen report.

> [!CAUTION]
> This skill can let an agent **merge code and publish releases while you
> sleep**. In some repositories, merging also deploys to production. Invoking it
> counts as asking to publish where a rule requires that. A bad release may be
> public before you wake, and withdrawing it may not undo the damage. Read
> [the skill](SKILL.md) first.

## Use

Invoke it the way your agent runs skills, for example:

```text
/gn fix the flaky tests
/gn upgrade the dependencies. Do not publish.
```

| When      | What happens                                                                      |
| --------- | --------------------------------------------------------------------------------- |
| Bedtime   | Confirms the goal, asks open questions, and surfaces likely permission blocks.    |
| Overnight | Makes ordinary decisions, logs how to undo them, and works around blockers.       |
| Morning   | Reports what needs you, what's done, what it decided, and what it couldn't check. |

The grant ends when you return, or at 9:00 the next morning unless you set
another time.

The run note is a shift log in `~/.local/state/gn/`, outside version control.
In the morning, [`gm`](../gm) turns it into a checked list of what needs you. If
you wake up before that, [`got-up-to-pee`](../got-up-to-pee) says whether the
run is fine without ending it.

## Limits

It merges only where your project rules or you allow it, and only after proof,
review, and checks pass. Releases the goal needs are included.

> [!IMPORTANT]
> Unless you name the action, it holds back on spending money, secrets,
> deletion, new repositories, registry entries, force pushes, access, DNS and
> account settings, unfixed security defects, and messages to people. Breaking
> releases and first-time publishes wait for morning too.

> [!WARNING]
> These limits are **instructions, not enforcement**. Back them with permission
> settings, branch protection, and narrowly scoped credentials.

> [!WARNING]
> It should start only when you invoke it. Claude Code
> (`disable-model-invocation`) and Codex
> ([`agents/openai.yaml`](agents/openai.yaml)) have settings for that, which are
> set here. Other agents may pick the skill up on their own: the skill tells
> them to stop and ask, which is again only an instruction.

> [!WARNING]
> A long run uses your plan or API credits. The skill's spending hold does not
> cap that.

> [!TIP]
> For the first night, pick a small goal, add "Do not publish," and keep the
> computer awake and signed in.

> [!NOTE]
> New and not yet proven on a full overnight run.

## Credits

- Inspired by [this post](https://x.com/hraness/status/2126561942781169752) from
  Ben Guo about the prompts he writes to Claude before bed.
- "Full send" and "full stop" are adapted from
  [tstack](https://github.com/t3dotgg/tstack).

[Skill](SKILL.md) | [License](LICENSE)
