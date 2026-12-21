# peer-review

Why does that project remind us of ours? Study it properly.

Takes a link to a competitor or peer project and the project of ours it
resembles, and turns them into a sourced comparison and a list of learnings.
The agent reads the primary sources (the post and its thread, the announcement,
the site and the docs), finds our counterpart repository, and writes a
first-pass comparison. It then clones the peer's code read-only, compares the
two dimension by dimension with file links, and ranks the learnings by value,
with a list of what we should keep doing differently. Each learning starts from
what our project needs and names the assumption behind it. It ends with a draft
umbrella issue for our repository, opened only after you approve it.

Ask your agent to "study this project and compare it with ours", or invoke the
skill by name.

## Worked example

A launch post for an open agent platform led to a study of that platform
against one of our own agent projects. The first pass compared concept,
architecture, target user, maturity and positioning. The second pass cloned the
platform's source at a pinned commit and compared it with our code across ten
dimensions, from stack and agent loop to hosting. The run ended with eleven
ranked learnings, a list of differentiators to keep, and an umbrella issue in
our repository that congratulated the platform on its launch. The issue lives
in a private repository, so it is not linked here.

[Skill](SKILL.md)
