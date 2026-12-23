---
name: try-it-and-see
description: Runs small, disposable experiments (technical spikes, prototypes, proofs of concept, draft sketches) to answer open design questions before a spec or design is agreed. Use when told "no code until we are aligned on the design", when a spec or design leaves feasibility, integration or design-option questions open, or when asked to try an idea, spike it, or prototype it first.
---

# Try it and see

"No code until we are aligned on the spec" stops premature implementation. It
also stops the small experiments that would make the design better. Keep that
rule for production code. Allow throwaway code that answers an open question.

## 1. Make each open question answerable

Read the spec or design. List each open question, and rewrite it as one
explicit, answerable question: "Can X do Y within Z?"

- Good: "Can the parser handle a 500 MB file in under 10 seconds?"
- Vague: "Is the parser fast enough?"

Order the questions by how much the design depends on the answer. If a question
has no clear pass or fail, sharpen it with the user before experimenting. [Don't
ask to ask](https://dontasktoask.com/): put the real question to them, with its
context.

## 2. Pick the lightest experiment

For each question, pick the smallest kind of experiment that can answer it:

- **Feasibility check**: does an API, tool, library or integration work as
  assumed? A script or a few commands is often enough.
- **Proof of concept**: does the core logic, data flow or interface hold? Build
  only the path that answers the question.
- **Draft sketch**: which design option is better? Sketch two or more options,
  only far enough to compare them.

Prefer reading docs or code over writing code, and a small script over a module.

## 3. Keep it disposable

- Write throwaway code only: no production modules, and no refactors of real
  code.
- Keep it in a scratch place that never ships and never lands in a pull
  request, such as a temporary directory outside the repository or a scratch
  branch you will not open a pull request from.
- Before you start, choose a time box for each experiment, such as 30 minutes
  or one hour. When it ends, stop and report what you have, even if the answer
  is partial.
- Bound each run in the code itself: cap loops, output size and running time,
  so a bug cannot fill the disk or run on. Afterwards, stop every process the
  experiment started and delete large output.
- Do not let experiment code drift into the real implementation. Production
  code starts fresh, after sign-off.

## 4. Report findings

Report one short findings note per question:

- **Question**: the question from step 1.
- **Tried**: what you did, and where the scratch code is.
- **Evidence**: outputs, numbers, errors.
- **Trade-offs**: what each option costs or gains.
- **Recommendation**: what you suggest for the design.
- **Still unknown**: what the experiment did not answer.

Separate what you tested from what you guess. Final alignment happens on
tested reality, not on a proposal.

## 5. Wait for sign-off

Ask the user to agree on the design, based on the findings. Write production
code only after that sign-off. Then delete the scratch code, or leave it in
place and say plainly that it is disposable.

## When not to use

- Reading the docs or the existing code already answers the question.
- The change is trivial, or the design is already agreed.
- The experiment would touch production, spend money, or use secrets without
  the user's approval.
