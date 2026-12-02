---
name: waiting-on
description: Shows what is waiting on a person across open GitHub issues and pull requests, in any organization or repository — unanswered replies, requested reviews, fixes, merges, and assignments — for the authenticated GitHub user or anyone else. Use whenever asked "what balls are in my court?", "what balls are in <name>'s court?", "what's waiting on <name>?", "what am I blocking?", "what is <name> blocking?", or for a daily waiting-on-me rundown.
---

# What is waiting on someone?

Read-only. Never write to GitHub, change notifications, or create a cache file.

In the commands below, replace `<skill-dir>` with the absolute path of the
directory that holds this file. `--cwd` runs the scripts from there, so the
commands work from any folder and Bun does not load that folder's `.env` or
`bunfig.toml`.

## Requirements

- Bun 1.4.5 or newer. The scripts use only `node:` modules, so no install
  step is needed.
- `gh` installed and authenticated (`gh auth status`). The collector reads
  GitHub over the network with your credentials.

## Whose court

"My court" is the authenticated `gh` user: pass no `--user`. For anyone else,
resolve the person to a GitHub login first. Never guess a login from a name. A
login the asker typed can be passed as-is. For a name, look among the members of
the organization in question:

```sh
gh api orgs/<org>/members --jq '.[].login'
gh api users/<login> --jq .name
```

If there is no organization to look in, or no member or more than one matches,
ask which login is meant.

## Collect

```sh
bun --cwd="<skill-dir>" scripts/collect.ts
```

Run it; there is no need to read the scripts. It authenticates with `gh` and
prints JSON to stdout. With no scope it searches every open issue and pull
request involving the person that the `gh` account can see. Pass `owner` (an
organization or a personal account) or `owner/repo` to narrow it, and
`--user <login>` to look from someone else's court. If the project you are
working in names a scope to use, pass it.

```sh
bun --cwd="<skill-dir>" scripts/collect.ts <owner>
bun --cwd="<skill-dir>" scripts/collect.ts <owner>/<repo>
bun --cwd="<skill-dir>" scripts/collect.ts --user <login>
```

It pages up to 1000 results per search (20 pages of 50), newest activity first,
and reports truncation. A narrower scope is faster and less likely to truncate.
Every item is classified by the mechanical table. "Their PR" is one the user
authored, or is assigned to without holding a change request on it.

| Move     | Signal                                                                                                                                                                         |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Fix      | Their PR has a change request still to answer, a failing check (required or not), or a conflict                                                                                |
| Reply    | They are involved (authored, assigned, commented, reviewed, or @mentioned) and someone else asked something they have not answered; an unanswered thread they joined or opened |
| Review   | A review is requested from them (including a team they belong to), or their own change request is theirs to look at again                                                      |
| Merge    | A PR they authored is approved, mergeable, green or without checks, with no standing change request                                                                            |
| Assigned | They are assigned, whatever else is true                                                                                                                                       |

Precedence is **Fix > Reply > Review > Merge > Assigned**; secondary moves are
listed. Closed, merged, archived, and draft pull requests are skipped.
Content-based bot noise (CI, deploy, preview, dependency bumps) is filtered and
counted; a bot reply on a thread they own still counts. A 👍 from the user on the newest
comment or review, or on a review thread's last comment, acknowledges it and
clears that Reply only. Agent-signed comments count as human.

- **Standing verdicts.** Each reviewer's latest approval or change request
  counts, however old. A later approval replaces a change request, a comment
  review does not, and a dismissal removes it.
- **Answers.** Anything the user does after an ask (a comment, review, approval,
  or thread reply) answers it, whatever it says. A review thread is answered in
  that thread, or by a later comment, verdict, or review with text; replying in
  one thread leaves the others open.
- **Mentions** match the whole login in any casing; a longer login or a team
  mention does not count.
- **Descriptions** count only for a mention of the user, until they do anything
  on the item, thumb up the description or the newest comment, or are asked to
  review it. A question that names nobody is not counted.
- **Handing back.** Once the head moves past the reviewed commit, or the
  reviewer is requested again, a change request is no longer the author's Fix,
  nor an ask they owe a reply. It is the reviewer's Review while requested, or
  until they give a newer verdict or a review with text on the new head. For the
  author or an assignee, a push **and** a new request to a reviewer also answer
  that reviewer's earlier review and thread asks; either one alone leaves threads
  as Reply. Conversation comments are not answered this way.
- **Push detection** compares commits, so force pushes and old commit dates
  count; if GitHub no longer has the reviewed commit, the head commit's date
  decides. GitHub does not say who pushed or whether the code changed: a base
  merge, a rebase, or someone else's commit counts too. A team request does not
  hand an author's change request back.
- **Checks.** No status rollup is treated as no checks, so a PR whose checks have
  not reported at all can briefly show as Merge; confirm before merging. Pending
  or expected checks, and unknown mergeability, are never Merge. GitHub computes
  mergeability on demand, so a later run may show it.
- **Limits.** Per item the search reads the 5 newest comments and reviews, the 20
  newest review threads, and the 20 newest review requests.

The JSON has `user` (whose court), `viewer` (who is authenticated), `scope`,
`generatedAt` (when it ran), `searches`, and `meta` (`pages`, `truncated`,
`scanned`, `skipped`, `counts`) alongside `balls`. Each ball carries `key`,
`move`, `secondary`, `title`, `url`, `repo`, `number`, `who`, `since`, and
`evidence`; see `scripts/types.ts` for the full shape. `who` and `since` name the open ask, else the newest news the user
has not answered, else a verdict still standing on their PR, else who handed
their change request back.

## Judge

1. Dedupe by `key` if the same item appears in both searches.
2. Read `meta` first: if `truncated` is true, say coverage is partial; report
   `skipped` counts. If `scanned` is 0, check the spelling of the scope before
   saying that nothing is waiting.
3. For each shortlisted ball, fetch the whole thread:

   ```sh
   bun --cwd="<skill-dir>" scripts/collect.ts --detail <owner>/<repo>#<number>
   ```

4. Spot-check the classification against the thread. Write **one line per
   item**, keeping the JSON order under three headings: **Ready to merge** (any
   Merge move), **Waiting on the user** (any Reply or Review move), and
   **Everything else** (Fix). Each is oldest first. Give the move, link, who is
   waiting, since when, and one short sentence on what they asked. Show the top
   10 overall, then counts for the rest. Drop any false positive from the output
   and say why; if a signal rule is at fault, note it for a code fix rather than
   working around it silently.
5. Items whose only move is **Assigned** stay out of the list and the top 10,
   and need no thread fetch. End with their count, as "N more are assigned, with
   nothing else pending", and list them only when asked.

When `user` differs from `viewer`, name that person in the third person instead
of "you", and say that the list covers only what the authenticated account can
read. Work in repositories outside that access is invisible.

The list can include private repositories from several owners. Do not post it
anywhere public.

## Notes

- Script map: `args.ts` (command line), `collect.ts` (search and shortlist),
  `searches.ts` and `retry.ts` (searching), `detail.ts` (whole thread), `classify.ts`, `activity.ts`, `description.ts`,
  `handback.ts`, and `signals.ts` (rules), `order.ts` (shortlist order), `gh.ts`
  and `query.ts` (GitHub access), `types.ts` (JSON shapes), `*_test.ts` and
  `test_builders.ts` (unit tests).
- The scripts are Node-compatible TypeScript; test them with
  `bun --cwd="<skill-dir>" test ./scripts`.
