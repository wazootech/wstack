# wstack

The skills we use to build Wazoo: how-we-build skills for coding agents that
work across repositories.

Owner: [EthanThatOneKid](https://github.com/EthanThatOneKid).

## Install

```bash
npx skills add wazootech/wstack
```

## Skills

| Skill | What it does | Needs |
| :---- | :----------- | :---- |
| [consolidate](skills/consolidate/SKILL.md) | Finds overlapping agent sessions and helps close them out | Claude Code; its last step runs [`wspace`](https://github.com/wazootech/workspace-cli) |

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
