# AGENTS.md

## What belongs here

- Reusable "how we build" skills that work across repositories, one per
  `skills/<name>/SKILL.md`.
- Product skills stay in their product repository.
- `.agents/skills` and `.claude/skills` are links to `skills/`, so agents
  working here find every skill. Edit only `skills/`. On Windows the links need
  `core.symlinks=true` (or Developer Mode) when cloning.
- The frontmatter `name` equals the directory name, and `description` is set.
- Skills work in any agent. Describe the capability a step needs, and name one
  agent's tool or path only as an example.
- This repository is public: no private names, paths, or personal data.

## How to work here

- Check before pushing: `bun install && bun run ci`.
- Each skill has a `README.md` for people. Keep the root `README.md` thin: one
  table row per skill, with the details in the skill's own `README.md`.
- `gn` and `goodnight` are one skill under two names. Edit only `skills/gn`,
  then run `bun run sync`. It generates every file in `skills/goodnight` except
  its `README.md`.
- Family-wide rules live in the
  [workspace guide](https://github.com/wazootech/workspace/blob/main/AGENTS.md#code-health-standards).
