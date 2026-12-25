---
name: holiday
description: Keeps an unattended session working for a whole day off, until the user is back or a set time passes. Agrees on a list of work before they leave, moves to the next item when one is done, then watches what it finished. Uses the same limits as `gn`. Only the user starts it, by invoking it by name.
argument-hint: "[work] [until <time>]"
disable-model-invocation: true
---

# Happy holidays

The user is taking the day off. Work through their list, and don't finish early:
the end is the time they come back, not the first finished goal.

Work and return time: $ARGUMENTS

If nothing appears on that line (some agents leave a placeholder there), take
both from the user's message.

## Same rules as `gn`

Read [`gn`](../gn/SKILL.md) in full first. If you cannot read it, stop and say
so: the limits are there. Its rules apply here, for starting, the check before
the user leaves, what the grant covers, held actions, "full send and full stop",
the run note and the report. Read "night" as "holiday". Only a user who invoked
`holiday` by name starts this one.

The sections below are the only differences.

## Before they leave

Agree on these in the same single message as the `gn` check:

1. **The list.** Work items in order, each with what "done" looks like. Ask for
   enough to fill the time, and propose items from this session, open issues and
   the user's own pull requests. The user's reply sets the list.
2. **The return time**, with date and time zone. Without one, use 20:00 local time on the day off: today, or tomorrow when they start this in the evening. If they plan to be away for more than one day, ask them
   to confirm the date, because the grant lasts that long.
3. **What restarts you.** A whole day needs a loop, goal or scheduled task that
   resumes from the run note, set to stop at the return time. If there is none,
   say that work stops when this session does.
4. **What to watch** when the list is done, such as deploys, checks or reviews.

## While they are away

- Name the run note `<YYYY-MM-DD>-<project>-holiday.md`, in the folder `gn`
  uses, so `gm` finds it. Put the return time and the list at the top.
- When an item is done or blocked, record it and start the next one.
- When the list is done, don't end the run and don't invent work. Go around
  again at a slow pace, about once an hour:
  1. Retry what was blocked, if something changed.
  1. Check what you merged or published, and fix what you broke.
  1. Answer checks and review findings on your own pull requests, inside the
     limits on messages to people.
  1. Do the watching you agreed on.
- Put new ideas in the report. Only the user adds items to the list.
- Between rounds, wait with a timer or scheduled task, not by staying busy.
- If usage limits run low, keep enough for the report.

## If they look in

A holiday has short visits, so a message does not end the run by itself. This
replaces the `gn` rule about the first message.

- A question about progress: answer it in a few lines and keep working.
- A new instruction: follow it. A change to the list or the return time goes in
  the run note.
- "I'm back", "stop", or normal back-and-forth work: the grant ends.
- Unclear: hold merges and releases, and ask whether they are back.

The grant always ends at the return time, even if nobody has come back. Then
stop the loop, write the `gn` report, and wait.
