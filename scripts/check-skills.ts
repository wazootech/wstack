// Checks the layout and frontmatter of every skill: skills/<name>/SKILL.md.
import {
  existsSync,
  lstatSync,
  readdirSync,
  readFileSync,
  readlinkSync,
} from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..", "skills");
const errors: string[] = [];

for (const file of readdirSync(root, { recursive: true, encoding: "utf8" })) {
  const parts = file.split(/[\\/]/);
  const base = parts.at(-1) ?? "";
  if (base.toLowerCase() !== "skill.md") continue;
  if (parts.length !== 2 || base !== "SKILL.md") {
    errors.push(`skills/${parts.join("/")}: expected skills/<name>/SKILL.md`);
  }
}

const skills = readdirSync(root, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);
if (skills.length === 0) errors.push("skills/: no skills found");

for (const skill of skills) {
  const path = join(root, skill, "SKILL.md");
  if (!existsSync(path)) {
    errors.push(`skills/${skill}: missing SKILL.md`);
    continue;
  }
  const text = readFileSync(path, "utf8");
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text)?.[1] ?? "";
  const field = (key: string): string =>
    new RegExp(`^${key}:[ \\t]*(.*)$`, "m").exec(frontmatter)?.[1]?.trim() ??
    "";
  if (field("name") !== skill) {
    errors.push(`skills/${skill}: frontmatter name must be "${skill}"`);
  }
  if (field("description") === "") {
    errors.push(`skills/${skill}: missing frontmatter description`);
  }
  if (!existsSync(join(root, skill, "README.md"))) {
    errors.push(`skills/${skill}: missing README.md`);
  }
}

// `goodnight` is the long name of `gn`: the two differ only in their name.
const unnamed = (skill: string): string => {
  const path = join(root, skill, "SKILL.md");
  if (!existsSync(path)) return "";
  return readFileSync(path, "utf8").replace(/^name: .*\r?\n/m, "");
};
if (unnamed("gn") !== unnamed("goodnight")) {
  errors.push("skills/goodnight: must match skills/gn apart from the name");
}

// Agents working here search `.agents/skills` and `.claude/skills`, which hold
// one link per skill. Without symlink support, Git checks a link out as a file
// holding its target.
const target = (path: string): string => {
  try {
    const link = lstatSync(path).isSymbolicLink();
    const text = link ? readlinkSync(path) : readFileSync(path, "utf8");
    return text.replaceAll("\\", "/");
  } catch {
    return "";
  }
};
for (const folder of [".agents/skills", ".claude/skills"]) {
  const path = join(root, "..", folder);
  const entries = existsSync(path) ? readdirSync(path) : [];
  for (const name of new Set([...skills, ...entries])) {
    const wanted = `../../skills/${name}`;
    if (!skills.includes(name) || target(join(path, name)) !== wanted) {
      errors.push(`${folder}/${name}: expected a link to a skill, ${wanted}`);
    }
  }
}

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`Checked ${skills.length} skill(s): ${skills.join(", ")}`);
