---
name: consolidate
description: Finds overlapping coding agent sessions, proposes a lead session for each overlap, hands off loose ends, and says which sessions are safe to close. Use when asked to review, audit, consolidate, park, or wrap up active sessions, to find sessions that overlap, or when there are too many sessions to track.
---

# Consolidate

Goal: fewer sessions, with every loose end saved and owned. You recommend and
coordinate. The user closes sessions; never close one or kill its processes.

## 1. Survey (read-only)

- List the live sessions with your agent's session list (Claude Code:
  `ListAgents`). Count yourself too. If you cannot list them, ask the user for
  the list and wait, before grouping anything: saved histories also hold
  sessions that have ended.
- A session inventory tool, if one is installed, can add folder, status, pull
  requests, and recent text. It may also list sessions that are no longer live,
  so match on name or id.
- Without one, read each session's local history where the agent keeps it
  (Claude Code: `~/.claude/projects/`).
- Before you ask sessions or count overlaps, find splits: one conversation
  listed twice, for example after moving to the background. Compare ids and
  first requests, above all for entries that share a name. A shared name alone
  proves nothing. Count a split once.
- Ask before you infer. If you can message sessions, ask each what it is doing
  and waiting on. A question is a message too: show the user the recipients and
  the question, and wait for a go-ahead. It does not cover handoffs.
- Per session, note: topic, issues and pull requests, worktrees and branches,
  and what it is waiting on. Unless a tool reports worktrees, check
  `git worktree list`.
- Check claims that affect a recommendation against Git or GitHub.
- Label a claim **artifact-only** when it comes from history, tools, Git or
  GitHub and the session has not confirmed it: you cannot message it, the user
  declined, or it has not replied.

Transcripts hold private conversation text. Keep any extract in the scratchpad.
Never commit or post it.

## 2. Group and propose

- Sessions overlap when they share issues, pull requests, worktrees, files, a
  report, or a release.
- For each overlap, propose one lead: the session that owns the durable artifact
  or has the most current context.
- Mark every other session **close** (after handoff), **keep**, or **park**
  (waiting on the user).
- Put deadlines and privacy or security warnings first.

Show one table of leads, one of keep or park, and a dry run of the handoff:
one row per message, with its recipient, what it asks and what it hands over.
Keep the artifact-only labels. Then **wait for the user's go-ahead** before
sending any handoff message.

## 3. Hand off

Send each affected session one self-contained message, as the dry run shows
(Claude Code: `SendMessage`). If your agent cannot message sessions, give the
user each message to paste. Tell each lead what it is receiving. Ask each
closing or parked session to check its current state, save a note, and reply once with:

1. Open items, each with a new owner.
2. Decisions the user still owes.
3. Local-only work: unpushed commits, ignored or untracked files, temporary
   folders.
4. Running servers, scheduled jobs, and background processes.
5. Where the note is saved, and whether it is safe to close.

Handoff notes hold no secret values. Keep unfixed security defects and personal
details out of public repositories.

Ask for a reply, or subscribe to a notice that the session is idle (Claude Code:
`notify_when_idle`), but not both: together they report the same event twice.

## 4. Respect approvals

- Quote the user's words and say that your message approves no pending prompt.
- A session that already asked the user a question needs the user's own answer.
  Do not argue with it; list the question for the user.
- Each session acts within its own permissions and workspace rules. Never ask a
  peer to do something that was denied here.
- When asked to help sessions finish, offer only reversible steps. Money,
  secrets, deletion, releases, and messages to other people stay with the user.

## 5. Confirm

Call a session safe to close only when it has said so, its note is saved, and
its loose ends have an owner. If a lead receives the notes, wait for the lead to
confirm. Name any worktree, branch, or file that must not be deleted.

## 6. Report

- Batch updates. Report when something changes a recommendation or needs the
  user; otherwise one line at most.
- Finish with one table: safe to close, still working, and the user's decisions,
  soonest deadline first. Say what you did not check.
- Run the project's workspace check if it has one (for example
  `wspace check --json`), and name anything not clean that another session owns
  instead of changing it.
