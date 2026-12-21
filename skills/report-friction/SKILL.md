---
name: report-friction
description: Files one precise GitHub issue about a problem met during real work, in the repository that owns it, after checking for duplicates. Use when a task hit a bug, behavior that differs from what was intended, or a gap that cost time or trust, and the user or the project's rules want it reported. Not for wish lists or improvement hunting.
---

# Report friction

One real problem, one precise issue, in the right place. No hunting.

## 1. Does it qualify?

Only a problem met during real work:

- a bug: something is broken or wrong;
- a divergence: behavior differs from what the docs or design say;
- a gap that cost time or trust during the task.

A wish, a style preference, or something you went looking for does not
qualify, even when the user asks for a report. Say so, and offer it as an
ordinary feature request instead.

Finish the current task first, then report at the next natural break.

## 2. Find the owner

Find the repository whose code, docs or skill caused the problem. Name the
artifact that should have prevented it, such as a rule, a check, or a doc
section.

A security defect never goes in a public issue. Tell the user, and stop. If
the owner has no public tracker, such as a hosted service, tell the user where
to report it instead.

## 3. Check for duplicates

Run a few searches of the owner's open and closed issues and pull requests,
each with two to four distinctive words. Quote terms with hyphens, or GitHub
reads them as exclusions:

```sh
gh search issues --repo <owner/repo> --include-prs '"<exact-term>" <word>'
```

Search the exact error text, flag or command too. Avoid words like "open" or
"merged" that read as state filters. If the owner closed an issue as not their
problem, follow its trail to the real owner.

- Already covered, and you have new evidence, such as a new version, a
  reproduction, or the exact command and error: add one comment with it, under
  the same checks as step 4 and draft rule as step 5. "Same here" is not
  evidence, even with a date.
- Already covered, nothing new: link the existing issue to the user, and stop.

## 4. Write it

- **What happened**, and **what was expected**.
- **How to reproduce it**: commands, versions, and the error. Keep shapes,
  counts and versions; drop the user's data.
- **Version**: yours, and whether the latest release or default branch still
  has the problem. Check that before filing, at the registry or releases page,
  not a local cache. If you could not check, say so.
- **Root cause**, only if you verified it, for example by reading the current
  source.
- **Recommended fix**: one concrete change, and the artifact it changes.

Keep it to one problem, with no patches in the issue. Follow
[`kiss`](../kiss/SKILL.md) if it is installed. Before posting, check the text
for secrets, tokens, private names, local paths, and private text.

## 5. File or draft

- File it straight away in a repository the user owns or can push to.
- Show the user a draft first when the repository belongs to someone else, or
  when the issue names or mentions a person. File it only on their go-ahead.

Give the user the issue link, the duplicate's, or the draft and where it would
go.
