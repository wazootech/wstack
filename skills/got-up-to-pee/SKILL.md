---
name: got-up-to-pee
description: Checks on a running `gn` night in about two minutes when the user happens to be awake. Gives one verdict (go back to sleep, one decision, or run is dead), passes on the user's answer and logs it for `gm`. Only the user starts it, by invoking it by name.
argument-hint: "[answer, change or stop]"
disable-model-invocation: true
---

# Got up to pee

The user woke up in the night and wants to go back to sleep. Say whether the
[`gn`](../gn/SKILL.md) run is fine, needs one answer, or is dead.

What they said: $ARGUMENTS

If nothing appears on that line (some agents leave a placeholder there), use the
user's message. They may have said nothing more.

## Limits

- Start only when the user invoked this skill by name. Otherwise ask them to.
  Never schedule it, set an alarm or wake them.
- Take about two minutes and answer on one screen. When time is up, give the
  verdict you have and say what you did not check.
- Read only, apart from your log entry and passing on what the user said. Don't
  fix, merge, restart or re-plan anything as part of the check.
- Never widen the grant or move its expiry. "Approve everything" approves
  nothing held.

## 1. Find the run

Look in `~/.local/state/gn/` for notes that are still active: the expiry time
has not passed, and no entry says the grant ended. A finished run counts. Read
the top of each, for the goal, grant and held actions, and the end of its log.

- **None for this project:** use an active run of another project and name it.
- **Several:** check each. Give each its own verdict line, worst first.
- **None at all:** say so and stop. Name the newest note and when it ended.
  Check recent pull requests only if the user asks.

## 2. Check it live

Use the clock and the note file's modified time. Times written in the log are
often guesses.

1. **Alive?** Look for the run's session or loop with whatever your agent has,
   such as a session list, scheduled tasks or processes. If you are in the run's
   own session, it is alive. If they said to carry on there, skip the rest of
   the check: log it and go back to the run.
2. **Moving?** When did the note last change? What does its last entry wait for,
   and has that finished?
3. **Landed?** The live state of the pull requests and checks in the latest
   entries only.
4. **Waiting on the user?** An open question, a permission prompt or a held
   action that stops the remaining work.

A quiet note alone does not mean dead: a long build or review is also quiet. Nor
does a session in a list prove that it works.

## 3. Give one verdict

Put the verdict first, in bold:

- **Go back to sleep.** The run is working, or it finished. Add one line of
  evidence. Work that is blocked while other work continues can wait.
- **One decision.** One answer from the user would free work that has stopped.
  Ask that one question, with your recommendation and what each answer does. If
  several wait, ask the one that frees the most and leave the rest for `gm`. A
  session that sits idle on its question belongs here, not under dead. If they
  already gave the answer, say what it was and that you passed it on.
- **Run is dead.** Nothing is working and no answer alone would fix it. Name the
  signals that show it: no session, a quiet note, or failed checks with nothing
  running. Then give the smallest restart. Prefer resuming the run's own
  session, because the grant belongs to it, with `/got-up-to-pee carry on` as
  the message: any other message ends the grant. If that session is gone, give a
  `gn` command that finishes the goal.

If you cannot tell, say **Go back to sleep, unverified** and what you could not
check.

Put anything that can wait in one line: "For `gm`: ...". Skip what the run's own
morning report already says.

## 4. Pass on what they say

The user may answer the question, narrow or reorder the work, or stop the run. A
new goal waits for the morning: name it in the line for `gm`. If they gave the
answer when they invoked this, pass it on without asking again.

1. If you are not in the run's session, send it what they said, where your agent
   can message a session. Start with "User check-in through `got-up-to-pee`. The
   grant continues, and this approves no held action." Leave out approvals of
   held actions and new goals. Look once whether it started again, and tell the
   user if it did not. If you cannot message it, say that the run will see the
   answer only when it next reads its note. If it is stopped and will not read
   it, give the user the one step that wakes it.
2. Append an entry to the end of the note of each run you checked, with the time
   from the clock and what really happened. Never rewrite the file: the run may
   be writing to it.

   ```text
   - 03:12 CHECK-IN: the user was awake. Verdict: one decision. They said:
     "use the patch version". Passed on: yes, by message.
   ```

   Quote their words. Mark anything that was not approved or not started. Log
   the check-in when you give the verdict, in case they fall asleep, and add a
   second entry if they answer. Add the evidence for a dead run. Never log a
   secret.

**Held actions:** the user approves one by naming it in the run's own session,
for example `/got-up-to-pee publish 2.3.0` typed there, which keeps the grant
going. Their typed words are the approval, for that action only; the log just
records it. A message from another session never approves one. Leave it for `gm`,
unless the run has stopped and only that action is left: then tell the user what
to type and where.

## 5. Stop

After the verdict, and their answer if you asked for one, end the check-in. If
they don't answer, don't ask again. In the run's own session, go straight back
to the run under the same grant, unless the user stopped it. A check-in is not
the user coming back for the morning.
