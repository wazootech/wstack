// `goodnight` is the long name of `gn`. `gn` is the source, and every file in
// `goodnight` except its README is generated from it. Not symlinks: in testing,
// the `skills` installer dropped a link into another skill, or, from a checkout
// without symlink support, installed a file holding the link's path.
import { existsSync, lstatSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

const skills = join(import.meta.dirname, "..", "skills");
const source = join(skills, "gn");
export const alias = join(skills, "goodnight");

// Each skill has its own README, and only `gn` holds the original license.
const handWritten = new Set(["README.md", "LICENSE"]);

/** content is what the file should hold, or null if it should not exist. */
export type Change = { file: string; content: Buffer | null };

function files(root: string): string[] {
  if (!existsSync(root)) return [];
  return readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((entry) => !entry.isDirectory())
    .map((entry) => relative(root, join(entry.parentPath, entry.name)))
    .map((file) => file.replaceAll("\\", "/"))
    .filter((file) => !handWritten.has(file));
}

function generate(file: string): Buffer {
  const content = readFileSync(join(source, file));
  if (file !== "SKILL.md") return content;
  const text = content.toString("utf8");
  const renamed = text.replace(/^name: gn(?=\r?$)/m, "name: goodnight");
  if (renamed === text) throw new Error("skills/gn/SKILL.md: no `name: gn`");
  return Buffer.from(renamed);
}

function holds(path: string, content: Buffer): boolean {
  // A link would read as current here, then break when installed.
  if (!existsSync(path) || !lstatSync(path).isFile()) return false;
  return readFileSync(path).equals(content);
}

/** stale lists what differs in `goodnight`, with removals first. */
export function stale(): Change[] {
  const wanted = files(source);
  // Without its source, every file in `goodnight` would look removable.
  if (!wanted.includes("SKILL.md")) throw new Error("skills/gn: no SKILL.md");
  const removed = files(alias)
    .filter((file) => !wanted.includes(file))
    .map((file) => ({ file, content: null }));
  const written = wanted
    .map((file) => ({ file, content: generate(file) }))
    .filter(({ file, content }) => !holds(join(alias, file), content));
  return [...removed, ...written];
}
