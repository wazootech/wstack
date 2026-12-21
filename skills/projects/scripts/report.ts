/** Item is one entry of a project, as `gh project item-list` prints it. */
export interface Item {
  /** The item's Status field; unset when nobody has picked one. */
  status?: string;
  title?: string;
  content?: { number?: number; repository?: string; title?: string };
}

/** Project is a project and the items read from it. */
export interface Project {
  number: number;
  title: string;
  url: string;
  closed: boolean;
  items: Item[];
  /** How many items the project holds, which can exceed the number read. */
  total: number;
}

/** line names one item as `owner/repo#1 title`, or by title for a draft. */
function line(item: Item): string {
  const { number, repository, title } = item.content ?? {};
  const name = title ?? item.title ?? "(untitled)";
  return repository && number
    ? `- ${repository}#${number} ${name}`
    : `- ${name}`;
}

/** report renders a project as Markdown: counts by Status, then items not Done. */
export function report(project: Project): string {
  const groups = new Map<string, Item[]>();
  for (const item of project.items) {
    const status = item.status ?? "No status";
    groups.set(status, [...(groups.get(status) ?? []), item]);
  }
  const counts = [...groups].map(
    ([status, items]) => `${status}: ${items.length}`,
  );
  const out = [
    `## ${project.title} (#${project.number}${project.closed ? ", closed" : ""})`,
    project.url,
    counts.join(", ") || "No items",
  ];
  if (project.items.length < project.total) {
    out.push(
      `INCOMPLETE: read ${project.items.length} of ${project.total} items`,
    );
  }
  for (const [status, items] of groups) {
    if (status !== "Done") out.push("", `### ${status}`, ...items.map(line));
  }
  return out.join("\n");
}
