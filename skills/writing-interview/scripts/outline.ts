// Finds outline lines that are not in the author's notes, word for word.

// Heading, quote and list markers. They are layout, not words.
const MARKERS = /^\s*(?:(?:#{1,6}|[-*+]|\d+[.)])\s+|>\s*)+/;
// A whole word, with what is joined to it: "non-blocking", "max_retries", "2.5".
const WORD =
  /[\p{L}\p{N}_'’]+(?:(?:-|(?<=\p{N})[.,](?=\p{N}))[\p{L}\p{N}_'’]+)*/gu;

/** OutlineLine is an outline line that the notes do not contain. */
export interface OutlineLine {
  /** Line number in the outline, from 1. */
  number: number;
  text: string;
}

const words = (line: string): string =>
  line.replace(MARKERS, "").replace(/\s+/g, " ").trim();

/** blocks joins wrapped lines. A blank line or a marker starts a new block. */
function blocks(notes: string): string[] {
  const found = [""];
  for (const line of notes.split(/\r?\n/)) {
    if (line.trim() === "" || MARKERS.test(line)) found.push("");
    found[found.length - 1] = `${found.at(-1)} ${words(line)}`.trim();
  }
  return found;
}

/** contains reports whether text is in block, without cutting a word. */
function contains(block: string, text: string): boolean {
  const spans = [...block.matchAll(WORD)].map(
    (word) => [word.index, word.index + word[0].length] as const,
  );
  const cuts = (at: number): boolean =>
    spans.some(([start, end]) => start < at && at < end);
  for (
    let at = block.indexOf(text);
    at >= 0;
    at = block.indexOf(text, at + 1)
  ) {
    if (!cuts(at) && !cuts(at + text.length)) return true;
  }
  return false;
}

/** missingLines returns the outline lines that are in none of the notes. */
export function missingLines(outline: string, notes: string[]): OutlineLine[] {
  const sources = notes.flatMap(blocks);
  return outline.split(/\r?\n/).flatMap((line, index) => {
    const text = words(line);
    if (text === "" || sources.some((block) => contains(block, text)))
      return [];
    return [{ number: index + 1, text }];
  });
}
