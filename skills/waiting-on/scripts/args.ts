/** Command-line arguments for the collector. */

export interface Args {
  /** Whose court to look in; undefined means the authenticated user. */
  user?: string;
  /** An owner or `owner/repo`; undefined searches everything visible. */
  scope?: string;
  /** Print every item, not only the first ones. */
  all: boolean;
}

// GitHub logins: alphanumerics and hyphens, 39 characters at most. Accounts
// managed by an enterprise also end in an underscore and a short code.
const LOGIN = /^[A-Za-z0-9][\w-]{0,38}$/;
// Anything else, such as a URL, would match nothing and look like no work.
const SCOPE = /^[A-Za-z0-9][\w-]*(\/[\w.-]+)?$/;

export function parseArgs(argv: string[]): Args {
  const rest = [...argv];
  let user: string | undefined;
  const flag = rest.indexOf("--user");
  if (flag !== -1) {
    user = rest[flag + 1]?.replace(/^@/, "");
    if (user === undefined || !LOGIN.test(user)) {
      throw new Error("--user expects a GitHub login");
    }
    rest.splice(flag, 2);
  }
  const all = rest.includes("--all");
  if (all) rest.splice(rest.indexOf("--all"), 1);
  const unknown = rest.find((a) => a.startsWith("--"));
  if (unknown !== undefined) throw new Error(`unknown option ${unknown}`);
  if (rest.length > 1) throw new Error("expected at most one owner/repo scope");
  const scope = rest[0];
  if (scope !== undefined && !SCOPE.test(scope)) {
    throw new Error(`expected an owner or owner/repo, not ${scope}`);
  }
  return { user, scope, all };
}
