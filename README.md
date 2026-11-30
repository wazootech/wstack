# wstack

The skills we use to build Wazoo: how-we-build skills for coding agents that
work across repositories.

Owner: [EthanThatOneKid](https://github.com/EthanThatOneKid).

## Install

These skills are written for Claude Code, so install them for it only:

```bash
npx skills add wazootech/wstack --agent claude-code
```

Add `--global` to use them in every project.

## Skills

| Skill | What it does | Needs |
| :---- | :----------- | :---- |
| [consolidate](skills/consolidate/SKILL.md) | Finds overlapping agent sessions and helps close them out | Claude Code; its last step runs [`wspace`](https://github.com/wazootech/workspace-cli) |
| [gn](skills/gn/SKILL.md), or [goodnight](skills/goodnight/SKILL.md) | Hands your agent a goal before bed: it asks its questions while you are awake, works through the night and leaves a report. **Can merge and publish** | Claude Code. Read [the warnings](#before-you-use-gn) |

## Before you use gn

> [!CAUTION]
> `gn` can let an agent **merge code and publish releases while you sleep**. In
> some repositories, merging also deploys to production. Typing `/gn` counts as
> asking to publish where a rule requires that. A bad release may be public
> before you wake, and withdrawing it may not undo the damage. Read
> [the skill](skills/gn/SKILL.md) first.

```text
/gn fix the flaky tests
/goodnight upgrade the dependencies. Do not publish.
```

The grant ends when you return, or at 9:00 the next morning unless you set
another time. It merges only where your project rules or you allow it, and only
after proof, review and checks pass. Releases the goal needs are included.

> [!IMPORTANT]
> Unless you name the action, it holds back on spending money, secrets,
> deletion, new repositories, registry entries, force pushes, access, DNS and
> account settings, unfixed security defects, and messages to people. Breaking
> releases and first-time publishes wait for morning too.

> [!WARNING]
> These limits are **instructions, not enforcement**. Back them with permission
> settings, branch protection and narrowly scoped credentials.

> [!WARNING]
> Manual start relies on `disable-model-invocation`, a Claude Code setting.
> Other agents may ignore it and start the skill on their own, so don't install
> it for them.

> [!WARNING]
> A long run uses your plan or API credits. The skill's spending hold does not
> cap that.

> [!TIP]
> For the first night, pick a small goal, add "Do not publish", and keep the
> computer awake and signed in.

> [!NOTE]
> New and not yet proven on a full overnight run.

`gn` is inspired by [a post](https://x.com/hraness/status/2126561942781169752)
from Ben Guo about the prompts he writes to Claude before bed. "Full send" and
"full stop" are adapted from [tstack](https://github.com/t3dotgg/tstack). Its
original license is in [`skills/gn`](skills/gn/LICENSE).

## Product skills

Skills about using or contributing to one product stay in that product's
repository:

- [wspace](https://github.com/wazootech/workspace-cli/tree/main/skills/wspace)
- [wiki](https://github.com/wazootech/wiki/tree/main/skills/wiki)
- [worlds-sdk-ts-onboarding](https://github.com/wazootech/worlds-sdk-ts/tree/main/skills/worlds-sdk-ts-onboarding)
- [wazoo](https://github.com/wazootech/wazoo-skills/tree/main/skills/engineering/wazoo)

## Check

With [Bun](https://bun.sh) installed, this checks the repository. There is
nothing to set up or build.

```bash
bun scripts/check-skills.ts
```

## Inspiration

- [pstack](https://github.com/cursor/plugins/tree/main/pstack) by Lauren Tan
  (poteto)
- [gstack](https://github.com/garrytan/gstack) by Garry Tan
- [tstack](https://github.com/t3dotgg/tstack) by Theo (t3dotgg)

## License

[MIT](LICENSE)
