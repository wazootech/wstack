---
name: peer-review
description: Studies a competitor or peer project that reminds someone of one of ours, from its primary sources and its code, then turns the findings into a sourced comparison, ranked learnings, and a proposal for an umbrella issue in our repository. Use when given a link to another project's post, announcement, docs or repository and asked why it resembles ours, how the two compare, or what we could learn from it.
---

# Peer review

Someone shares a link to another project and asks why it reminds them of one of
ours. Answer from primary sources, go as deep as the code, and end with
learnings our project can act on. Stay respectful of the other project, and
read-only everywhere except the issue you propose.

## 1. Take the trigger

Start from two things: a link to the peer project (a post, an announcement, docs
or a repository) and the project of ours it reminds someone of. If either is
unclear, say which one and ask before going further.

## 2. Read the primary sources

- Read the linked post in full, including its long-form text, and read its
  thread, including replies that link the announcement or the code.
- Follow the links to the announcement, the official site and the docs.
- Note what you could not access, such as a video, a login wall or a failed
  fetch. Do not describe content you did not read.
- Treat summaries written by others, including other agents, as leads to check,
  not as sources.

## 3. Find our counterpart

- Find our project's repository, which may be private. Read its `README.md`,
  its `AGENTS.md` if it has one, its docs, and its open and closed issues.
- Read only. Do not change our repository in this step.

## 4. Write a first-pass comparison

Compare the two on concept, architecture, target user, maturity and
positioning. Then list where they overlap and where they differ, and say what
likely made one remind someone of the other. Mark anything inferred as
inferred, and link the post, the peer project and our repository.

Stop here if a first-pass comparison is all that was asked for.

## 5. Go to the source

- Find the peer project's source. Clone it read-only into a scratch directory,
  and record the commit you studied. Never push to it, open issues or pull
  requests on it, or comment on it.
- If the peer's source is not public, you may study a public upstream or the
  closest open implementation it builds on. Say so in the report, and mark
  claims about the closed peer that rest on that code as unverified. The same
  read-only rules apply.
- Read its design docs and the code behind each claim.
- Build a dimension-by-dimension table: stack, agent loop, memory,
  verification and audit, permissions, evals, scheduling, clients,
  multi-agent, and hosting. Adapt the dimensions to the kind of project.
- Link the file in each repository that supports each cell. If a dimension has
  no counterpart, say so rather than guessing.

## 6. Extract learnings

- List itemized learnings, ranked by value to our project. Start each one with
  what our project needs, without naming the peer's solution.
- Give each one a one- or two-line rationale, a link to the peer's source file,
  and the file in our repository it would touch.
- Name the assumption behind each one, and say whether you checked it in the
  code.
- Prefer the smallest change that meets the need.
- "The peer does it" is not enough. Question a learning with no other support,
  and move one that doesn't fit us to the differentiators.
- For each top learning, name a cheap check that could show it doesn't help.
- Link related existing issues in our repository instead of repeating them.
- Add a "keep as differentiators" list: what our project does differently and
  should not copy.

## 7. Propose an umbrella issue

Draft one umbrella issue for our repository that collects the learnings:

- Open with a respectful acknowledgment of the peer project, such as
  congratulations on a launch, with links to its sources.
- Include the ranked learnings as a checklist, with their links.
- Link related existing issues. Do not create sub-issues.
- Use a label that already exists. Do not create labels.

Show the draft, including the target repository, and open the issue only after
the user approves it. If our repository is private, never copy the issue or its
contents into a public place.

## Rules

- Never invent facts. Cite a source for every claim about either project.
- Keep the peer project's code, issues and discussions read-only.
- Anything outbound, such as an issue, comment, post or message, needs the
  user's approval. Never comment on or contact the peer project or its people.
- Never print, store or commit secrets or tokens.

## Report

Return the comparison, the table, the ranked learnings, and the issue draft or
its URL if it was approved and opened. List what you could not access.

## When not to use

- The question is only about our own project, with no peer to compare.
- The user wants a market survey of many projects rather than a close study of
  one.
