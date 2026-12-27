# got-up-to-pee

You woke up in the middle of the night, and an agent is working on your
[`gn`](../gn) goal. Is it fine? Find out in about two minutes, then go back to
sleep.

You get one verdict:

| Verdict              | Meaning                                         | What you do              |
| -------------------- | ----------------------------------------------- | ------------------------ |
| **Go back to sleep** | It is working, or it finished.                  | Nothing                  |
| **One decision**     | One answer from you frees work that stopped.    | Answer                   |
| **Run is dead**      | Nothing is working. It says which signs it saw. | Run the restart it gives |

## Use

Invoke it the way your agent runs skills, in the run's session or a new one:

```text
/got-up-to-pee
/got-up-to-pee use the patch version
/got-up-to-pee stop the run
```

It passes your answer to the run and logs it in the run note, where
[`gm`](../gm) finds it in the morning. Everything else waits for `gm`.

## Limits

- It never wakes you, and never runs on a schedule.
- It does not merge, fix or restart anything, and it does not change what `gn`
  may do or when the grant ends.
- To approve an action that `gn` holds back, name it in the run's own session.
  An answer passed on from another session does not count.
- Passing on an answer needs an agent that can message its other sessions.
  Otherwise the run sees it when it next reads its note.

> [!WARNING] These limits are instructions, not enforcement, as in
> [`gn`](../gn#limits).

> [!NOTE] New. Tried on simulated runs, not yet on a real night.

[Skill](SKILL.md)
