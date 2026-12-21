# milestone-align

Agree on the plan before any work starts.

Your agent reads the goal and the code, then asks questions round by round, each
with a recommended answer, until none are open. It shows you the plan, and only
after your yes creates:

- a GitHub milestone,
- native sub-issues under the parent issue,
- native "blocked by" links between them,
- a `## Decisions` section, including where you overruled it and why.

It does not start the work.

Ask your agent to "align a milestone for this goal", or invoke the skill by
name. It needs the [GitHub CLI](https://cli.github.com) and push access to the
repository.

Prior art: mattpocock/skills
[`grill-me`](https://github.com/mattpocock/skills/tree/main/skills/productivity/grill-me),
[`to-spec`](https://github.com/mattpocock/skills/tree/main/skills/engineering/to-spec)
and
[`to-tickets`](https://github.com/mattpocock/skills/tree/main/skills/engineering/to-tickets).

[Skill](SKILL.md)
