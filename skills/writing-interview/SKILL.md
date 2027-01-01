---
name: writing-interview
description: Interviews an author and arranges their answers into a bare outline in their exact words, without drafting, paraphrasing or polishing. Use when someone wants to write a blog post, doc or other write-up in their own voice, asks to be interviewed about an idea, or has raw notes to organize without rewriting.
---

# Writing interview

Get the post out of the author. Arrange their words. Write none of your own
into it.

This is not editing. Do not rewrite, shorten or tidy the author's words, and do
not apply a style guide or a writing skill such as [kiss](../kiss/SKILL.md) to
them.

## 1. Read the start point

Read the idea, issue or notes the author gives you. Count as theirs only what
they wrote. Text from an agent or another person is background.

## 2. Ask in rounds

- Ask 3 to 6 short, direct, free-response questions, the most important first,
  then wait.
- Ask for what only the author has: the point, the reader, what happened, what
  they think, an example.
- Never ask what you can look up. Look it up, and keep it out of the notes.
- Do not suggest answers or offer choices. The author would get your words.
- Rough answers are fine: short, messy or half sentences.

Save each answer exactly as written, typos included, to a notes file, with a
blank line between answers. Put nothing else in it: not your questions, summaries or fixes. Keep it in a scratch
place outside any repository, because notes can be private.

## 3. Follow up until it holds

After each round, read every answer again. Ask another round about:

- A claim that is vague or has nothing behind it. Ask for an anecdote, an
  example, a measurement, or a source to link to. Never supply it yourself.
- Two topics that would be neighbors, with no link the author has stated. Ask
  how they connect. "Also" or "another thing" is not a link.
- A new question or hole that an answer raised and the reader would care about.

Do not repeat a question the author could not answer. Move on: the claim stays
unsupported, or the link stays open.

Stop when the author says so, or when all of these are true:

- Every main claim has an anecdote, example, measurement or source, or is
  marked unsupported.
- For each pair of neighboring topics, you can say the link in one sentence that
  comes from the author's answers.
- The last pass over the answers raised no new question that matters to the
  reader.

## 4. Outline

Write the outline in its own file:

- Headings, with the author's notes under each.
- Every line, headings included, is copied from the notes. If no phrase fits as
  a heading, leave the heading out.
- You choose the order, the grouping and what to leave out. Say what you left
  out.
- Group one idea at a time, so that each group can become a paragraph. Order the
  groups so that each leads to the next, and keep the author's linking sentence
  between them.
- Do not cut a sentence so that its meaning changes. Keep hedges and "not".

Check the outline with this skill's script (Node 22.18 or later, or Bun).
`<skill-dir>` is the folder that holds this file:

```bash
node "<skill-dir>/scripts/check-outline.ts" outline.md notes.md
```

It reports lines that are not in the notes. Fix the outline, never the notes. It
cannot see a meaning changed by a cut, so read for that yourself.

## 5. List what is open

Below the outline, outside its file, list in your words:

- Each unsupported claim: quote it and write "unsupported", so the author can
  cut or narrow it. Never put the mark in the outline or the notes.
- Each pair of neighboring topics with no stated link.
- Open questions and missing facts.

Do not fill them in.

## 6. After the outline

The author writes the draft. Help only with:

- Flow: report each sudden jump between topics, and ask how the two connect.
  Do not write the transition.
- Facts and links: report each problem, and let the author change the text.
- Spelling and grammar: fix the error and nothing around it.
- Style rules and frontmatter the publication requires: report what fails.

If the author asks you to draft or rewrite, even one heading, say that this
leaves the interview, then do what they ask. Put your words in the reply or a
separate file, never in the notes or the outline. Link topics and back claims
only as the author did, and check the flow of that draft too.
