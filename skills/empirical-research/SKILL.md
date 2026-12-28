---
name: empirical-research
description: Judges a new ask or idea against a project's principles and goals, settles the deciding fact by running code, and answers do it, don't, or not yet. Use when someone proposes a feature, change, tool or claim, or asks whether a project should do something or already does it.
---

# Empirical research

This decides whether to do something. To answer how to design it, use
[`try-it-and-see`](../try-it-and-see/SKILL.md). To learn from another project,
use [`peer-review`](../peer-review/SKILL.md).

## Steps

1. **Restate the ask** in one sentence, and who it helps.
1. **Name the goal it moves,** from the project's goals
   ([`project-goals`](../project-goals/SKILL.md)). If none, say so. Say if the goals are only proposed.
1. **Name the principles it touches**
   ([`design-principles`](../design-principles/SKILL.md)). If the project has
   no goals or principles written down, say that and carry on.
1. **Find the one fact the answer depends on.** Write it so that a run could
   prove it false, and say which result would change your answer. If another fact could reverse it and you can't
   test it, name that one too.
1. **Look for prior answers** in issues, decision records and docs. Check each
   one's date against the history: it may be out of date.
1. **Run it** on the current code, with local or test data. Never load test
   real infrastructure.
1. **Answer:** do it, don't, or not yet, with the evidence. "Don't" is a good
   result.

## How sure are you

Say which of these you reached for each fact:

1. Someone said so.
1. A line of code shows it.
1. A test or script ran the real code.
1. The released or deployed product did it, as users get it.

A fact below the third is unproven. Say so.

## Numbers

Before you report one, say what limits it and what else it could be measuring,
such as errors, skipped work or a warm cache. Give the run count and the range.
One run is a ballpark.
