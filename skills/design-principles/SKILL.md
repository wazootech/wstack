---
name: design-principles
description: Writes, applies and maintains a repository's durable rules for design decisions, each tied to a real past failure or decision and to what enforces it. Use when asked for design principles, when the same mistake or argument keeps coming back, or before designing or reviewing a change in a repository that has them.
---

# Design principles

A principle is a rule that decides between two reasonable designs. The list
lives in the repository it governs, in `docs/principles.md` unless it already
has a home.

## Apply them

Read the list and apply the ones the change touches. In the pull request, name
each one that changed a decision, and say what it changed. A name with no
decision behind it wasn't applied.

## Write the list

1. **Collect evidence before rules.** Read the repository's decision records,
   agent instructions, architecture docs, fix and revert commits, and review
   comments.
1. **Group it.** A mistake counts once it has happened twice. A decision counts
   when its record gives a reason.
1. **Write 5 to 8 principles.** For each, give a short name, one or two
   sentences, and the failures or record behind it, with links. Drop any that
   would suit every project, such as "write clean code". Link to a rule the repository's instructions
   already state instead of restating it.
1. **Say what enforces each one:** a type, a test, a lint, a check, or only
   review. Then name the gap. A principle with a weak check is work to do.
1. **Check each gap before you write it.** Read the tests or run them. Don't
   guess that something is uncovered.
1. **Get a person's agreement.** These are judgment calls: mark the list
   proposed until someone agrees, and open any pull request as a draft.

## Keep the list

Add a principle after the same mistake happens twice. Delete one when a check
makes the mistake impossible: prefer that check to more prose.
