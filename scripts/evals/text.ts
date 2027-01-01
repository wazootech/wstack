// Counts words and sentences the way a reader would see Markdown.

/** countWords counts the words of `text`, with a link counted by its label. */
export function countWords(text: string): number {
  return words(plain(text));
}

function words(text: string): number {
  return text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
}

function plain(text: string): string {
  return text
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/<(https?:[^>]*)>/g, "$1");
}

/**
 * sentences splits Markdown prose into sentences. Code blocks, headings and
 * tables are not prose. A list item or a paragraph ends a sentence.
 */
export function sentences(text: string): string[] {
  const prose = plain(text.replace(/```[\s\S]*?(```|$)/g, "\n\n"))
    // Inline code is one word, whatever it holds.
    .replace(/`[^`\n]*`/g, "code")
    .replace(/\b(e\.g|i\.e|vs|etc)\./g, "$1");
  const blocks: string[] = [];
  let open = false;
  for (const line of prose.split("\n")) {
    const trimmed = line.trim();
    if (trimmed === "" || /^(#|\|)/.test(trimmed)) {
      open = false;
      continue;
    }
    const item = /^([-*+]|\d+\.)\s+/.exec(trimmed);
    if (item || !open) blocks.push(trimmed.slice(item?.[0].length ?? 0));
    else blocks[blocks.length - 1] += ` ${trimmed}`;
    open = true;
  }
  return blocks
    .flatMap((block) => block.split(/(?<=[.!?])\s+/))
    .filter((sentence) => words(sentence) > 0);
}

/** longSentences returns the sentences over `limit` words. */
export function longSentences(text: string, limit: number): string[] {
  return sentences(text).filter((sentence) => words(sentence) > limit);
}

/** numbered writes `items` as a list numbered from 1. */
export function numbered(items: string[]): string {
  return items.map((item, i) => `${i + 1}. ${item}`).join("\n");
}
