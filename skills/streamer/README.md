# streamer

Keeps secrets and personal data off screen while you live-stream a coding
session. The agent uses values without reading them, and copies what you need
into a private folder that you open after the stream.

> [!CAUTION]
> This is **best effort, not a guarantee**. These are instructions, not a filter:
> nothing blocks the agent if it gets one wrong. Don't stream with live
> production credentials.

## Use

Invoke it before you go live, the way your agent runs skills:

```text
/streamer
/streamer also hide our customer names
/streamer off
```

Whatever you type is on screen, so list extra things to hide before you go live,
and never paste a value into the chat.

The private folder is `~/.local/state/streamer/<time>/`, or
`%LOCALAPPDATA%\streamer\<time>\` on Windows. Windows administrators can still
read it. Delete it when you are done.

## Limits

- It can't hide what is already on screen, in scrollback or in history.
- It can't control your other windows, notifications, editor tabs, or anything
  your agent shows on its own, such as files you attach.
- An error message, file name or commit subject can still carry a value.
- Claude Code (`disable-model-invocation`) and Codex
  ([`agents/openai.yaml`](agents/openai.yaml)) are set to start it only when you
  do. Other agents only have the instruction.
- Not yet used on a real stream.

## Credits

Ideas, with the text written fresh:

- [`streamer-mode`](https://github.com/LucasSantana-Dev/sharekit-profile/blob/HEAD/claude/skills/streamer-mode/SKILL.md)
  by LucasSantana-Dev (MIT): banned commands with safe alternatives, pre-flight
  check, private findings, and the interrupt on exposure.
- [`recording`](https://github.com/glebis/claude-skills) by glebis: stable dummy
  values for personal data.

[Skill](SKILL.md)
