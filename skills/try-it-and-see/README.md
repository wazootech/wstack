# try-it-and-see

Will this work? [Try it and see.](https://tryitands.ee/)

Lets agents run small, disposable experiments before a spec or design is
agreed. "No code until we are aligned" still holds for production code. It just
doesn't block a throwaway check that answers an open question.

Each open question becomes an explicit, answerable question. The agent picks
the lightest experiment (a feasibility check, a proof of concept, or a draft
sketch), keeps it in a scratch place that never ships, time-boxes it, and
reports findings: what it tried, the evidence, the trade-offs, and a
recommendation. Production code waits for your sign-off on the design.

Ask your agent to "try it and see before we commit to a design", or invoke the
skill by name.

Prior art: GitHub's
[`create-technical-spike`](https://github.com/github/awesome-copilot/tree/main/skills/create-technical-spike)
skill ([MIT](https://github.com/github/awesome-copilot/blob/main/LICENSE)),
which has agents write a time-boxed spike document before implementation.

[Skill](SKILL.md)
