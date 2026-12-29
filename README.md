# wstack

Skills for how we build Wazoo, for any coding agent that reads
[Agent Skills](https://agentskills.io).

Owner: [EthanThatOneKid](https://github.com/EthanThatOneKid).

## Install

```bash
npx skills add wazootech/wstack
```

To use one copy in several agents, clone this repository and run `bun run link`.
It links every skill into `~/.claude/skills` and `~/.agents/skills`, and never
replaces what is already there.

## Skills

| Skill                                           | What it does                                                            |
| :---------------------------------------------- | :---------------------------------------------------------------------- |
| [consolidate](skills/consolidate)               | Finds overlapping agent sessions and helps close them out               |
| [design-principles](skills/design-principles)   | Keeps a repository's design rules, and what enforces them               |
| [empirical-research](skills/empirical-research) | Judges a new ask by running code                                        |
| [gm](skills/gm)                                 | Turns a `gn` night into a checked morning list                          |
| [gn](skills/gn)                                 | Works toward your goal overnight. **Can merge and publish**             |
| [got-up-to-pee](skills/got-up-to-pee)           | Checks on a `gn` night while you're briefly awake                       |
| [holiday](skills/holiday)                       | Works through your list until you're back. **Can merge and publish**    |
| [kiss](skills/kiss)                             | Keeps writing short and clear                                           |
| [mergeable](skills/mergeable)                   | Says whether a pull request is ready to merge, and why                  |
| [milestone-align](skills/milestone-align)       | Turns a goal into an agreed milestone of sub-issues                     |
| [milestone-run](skills/milestone-run)           | Works through a GitHub milestone, one pull request per issue            |
| [mutate](skills/mutate)                         | Checks that tests catch breakage in the lines a change touched          |
| [new-repo](skills/new-repo)                     | Sets up a new repository with gates and protections from the start      |
| [one-way](skills/one-way)                       | Narrows a repository to one way for each thing                          |
| [peer-review](skills/peer-review)               | Compares a peer project with ours and proposes ranked learnings         |
| [project-goals](skills/project-goals)           | Measures success for a project and each part                            |
| [projects](skills/projects)                     | Reads the status of GitHub Projects                                     |
| [report-friction](skills/report-friction)       | Files one precise issue about a real problem met during work            |
| [streamer](skills/streamer)                     | Keeps secrets and personal data off screen on a live stream             |
| [try-it-and-see](skills/try-it-and-see)         | Runs disposable experiments to answer design questions before alignment |
| [waiting-on](skills/waiting-on)                 | Shows which GitHub issues and PRs are waiting on a person               |
| [writing-interview](skills/writing-interview)   | Interviews you and outlines your post in your own words                 |

Skills about one product stay in that product's repository.

## Check

With [Bun](https://bun.sh) installed, this sets up and checks the repository.

```bash
bun install && bun run ci
```

[Evals](evals) score a skill, so you can tell whether a change helped.

Inspired by [pstack](https://github.com/cursor/plugins/tree/main/pstack),
[gstack](https://github.com/garrytan/gstack) and
[tstack](https://github.com/t3dotgg/tstack). [MIT](LICENSE).
