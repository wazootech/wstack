# AGENTS.md

## What belongs here

- Reusable "how we build" skills that work across repositories, one per
  `skills/<name>/SKILL.md`.
- Product skills stay in their product repository.
- `.agents/skills/<name>` and `.claude/skills/<name>` are links to
  `../../skills/<name>`, so agents working here find the skills. Add both with
  each new skill, and edit only `skills/`. On Windows the links need
  `core.symlinks=true` (or Developer Mode) when cloning.
- The frontmatter `name` equals the directory name, and `description` is set.
- Skills work in any agent. Describe the capability a step needs, and name one
  agent's tool or path only as an example.
- This repository is public: no private names, paths, or personal data.

## How to work here

- Check before pushing: `bun install && bun run ci`.
- Each skill has a `README.md` for people. Keep the root `README.md` thin: one
  table row per skill, with the details in the skill's own `README.md`.
- `gn` and `goodnight` are one skill under two names. Edit
  `skills/gn/SKILL.md`, copy it to `skills/goodnight/SKILL.md` and set
  `name: goodnight`.
- Family-wide rules live in the
  [workspace guide](https://github.com/wazootech/workspace/blob/main/AGENTS.md#code-health-standards).
