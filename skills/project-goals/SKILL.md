---
name: project-goals
description: Defines how a project and each of its parts measure success, with a command or source and a measured baseline for every measure. Use when asked for project goals or success metrics, when choosing what to work on, or when deciding whether a change worked.
---

# Project goals

The goals live in the repository they describe, in `docs/goals.md` unless they
already have a home.

## Use them

Before starting work, name the measure it should move. Afterwards, run that
check again and report both values. If no measure fits, say so: either the work
isn't worth it or a goal is missing.

## Write them

1. **One sentence for the whole project:** what a user gets done, and the sign
   that it was worth it to them. If nothing shows that yet, say so.
1. **A row for each part** (a package, a service, or a promise to users): what success is, the command or source that checks
   it, and today's baseline with its date and commit.
1. **Run every check yourself,** on a fresh install from the lockfile at the
   commit you name. If a result disagrees with CI, find out why before you
   record it. A measure you couldn't run is "not measured", with the reason.
1. **Say what isn't success.** List the numbers that look like progress but
   aren't, such as merged pull requests or raw download counts, and why.
1. **List what has no measure yet.**

Targets belong to a person. Propose them and mark them as proposed. You may
update a baseline that you measured.

Some goals are private. In a public repository, link to where they are kept and
copy nothing.
