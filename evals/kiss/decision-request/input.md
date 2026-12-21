I have been thinking a fair amount about the question of how we ought to go about keeping the skills in this repository from slowly getting worse over time as more and more people make edits to them, and I wanted to put a proposal in front of you so that we can make a decision about it.

At the moment, the only thing that the CI checks is the layout of the files and their frontmatter, which means that a change which makes a skill behave worse would pass without anybody noticing, and a review by a person is the only safeguard that we have against that happening. Experts say that evaluations are crucial in today's rapidly changing landscape.

There are two options that I can see. The first option is that we build a small runner of our own, which would work with any agent but which we would then have to maintain ourselves. The second option is to use `claude plugin eval`, which would mean less code for us, but it only works with Claude. I am leaning towards the first option, mainly because these skills are meant to work in any agent. Running the evals would cost money, on the order of a few dozen model calls each time, so I would not want them to run in CI.

Could you let me know by Thursday which of the two options you would prefer? If I do not hear anything, I will not start on either of them.
