---
name: new-repo
description: Sets up a new or nearly empty GitHub repository to the project's standards, with starting files, format, lint, type, test, file-length and secret-scan gates, workflows copied from a reference repository, a setup pull request, secret scanning, push protection and required checks, each setting read back. Use when asked to create, scaffold, bootstrap or set up a new repository. Not for bringing a repository that already has code up to standard. Bun and TypeScript only.
---

# New repository

Put the gates in place before the first feature. Read the current state before
every change, and change only what differs. A second run changes nothing.

Needs `git`, Bun and `gh`, signed in with admin access to the repository.

## Ask first

Get the user's approval each time, naming the exact repository, before you:

- create a repository;
- change its visibility;
- add it to a workspace registry.

Never replace or delete an existing file or setting without asking.

## 1. Read the standards and the target

The standards are the project's `AGENTS.md`, the documents it links, and what
the user says. Take from them the owner, visibility, license and its copyright
holder, merge rules and **reference repository**. Ask for what they do not say.
Never guess a reference repository.

```sh
gh repo view <owner/repo> --json isEmpty,visibility,defaultBranchRef,viewerPermission
gh pr list -R <owner/repo> --head new-repo-setup --state all --json number,state,url
```

- No repository: after approval, `gh repo create <owner/repo> --public` or
  `--private`. Add no `--add-readme`, license or template.
- Empty repository: `gh repo clone <owner/repo>` and use `main` as the default
  branch unless the standards name another.
- Code, but no `new-repo-setup` pull request: stop. This skill is for new
  repositories.
- Setup pull request open: continue on its branch.
- Setup pull request merged: add no files. Report any that are gone from the
  default branch, comparing with `README.md` and the pull request's files
  (`gh pr view <number> -R <owner/repo> --json files`). Then go to steps 2 and 5.

## 2. Turn on secret scanning

Do this before the first push. Read, run only the command for what is off, and
read again:

```sh
gh api repos/<owner/repo> --jq .security_and_analysis
gh repo edit <owner/repo> --enable-secret-scanning
gh repo edit <owner/repo> --enable-secret-scanning-push-protection
```

A private repository needs a paid plan for these. If GitHub refuses, report it
and continue. Do not change the visibility to get a feature.

## 3. Add the files

Clone the reference repository into a temporary folder and note its commit:

```sh
gh repo clone <reference> <tmp> -- --depth 1
git -C <tmp> rev-parse HEAD
```

Copy from it rather than writing your own, so the new repository cannot drift
from the standard:

- Workflows for the gates: CI, file length and secret scan. Read each one
  first. Skip any that publishes, deploys, needs a secret or serves only the
  reference repository (a package index refresh, for example).
- Gate configuration: `package.json` scripts and tool versions, compiler, lint,
  format and package manager settings, `.gitattributes`, `.gitignore` and the
  dependency update configuration.

Copy no other tool's configuration unless the standards ask for it.

Adapt the copies: names, paths, owners and file-length exceptions. Rewrite
scripts that name the reference's files. Rename jobs whose names fit only the
reference or do not say what they check, before you require them. Drop what
points at the reference repository, and shared presets that are private or turn
on auto-merge (read each one), unless the standards ask for them.

Every action in a workflow needs a full commit SHA with a version comment.
Keep the reference's pins. Resolve a missing one:

```sh
gh api repos/<action-owner>/<action>/commits/<tag> --jq .sha
```

Write these yourself, short:

- `README.md`: owner, purpose, and one command that sets up and tests.
- `AGENTS.md`: that command, and a link to the standards if it is public.
- `LICENSE` for a public repository: the one the standards name
  (`gh api licenses/<key> --jq .body`, then fill in the year and holder).
- `.github/CODEOWNERS`: an owner with write access.
- One small source file and its test, so every gate has something to check. Use
  the test framework the reference's tests use.

## 4. Run, scan, open the pull request

1. In an empty repository, commit only `README.md` on the default branch. It is
   the base of the pull request.
1. Put everything else on a `new-repo-setup` branch.
1. Run `bun install` and commit `bun.lock`. Run the formatter, then every
   command and inline script in each copied workflow, except installing and
   running the secret scanner (next step). Fix failures now.
1. Before **each** push, scan the commits with gitleaks, using the version the
   secret scan workflow pins. Check a downloaded binary against the release's
   checksums.

   ```sh
   gitleaks git --redact --exit-code 1 .
   ```

   A finding stops the push. Never print the value.

1. Push the default branch, then the setup branch.
1. `gh pr create`, stating the reference repository and commit copied from.
   Fill in the pull request template the standards or the repository give;
   `--body` skips it.
1. `gh pr checks <number> --watch`. Fix failures in the branch and push again.

## 5. Require the checks

Read what already protects the default branch:

```sh
gh api repos/<owner/repo>/rules/branches/<branch>
gh api repos/<owner/repo>/branches/<branch>/protection
gh api repos/<owner/repo>/rulesets
```

A 404 from `protection` means there is none. If a rule already covers this,
change nothing and report any difference.

Otherwise list the check names from the pull request's head commit:

```sh
gh api repos/<owner/repo>/commits/<sha>/check-runs \
  --jq '.check_runs[] | {name, app: .app.id}'
```

Require only checks that run on every pull request. A check behind a path or
branch filter can block merges forever. Save this as `ruleset.json` outside the
repository, with one entry per check:

```json
{
  "name": "new-repo",
  "target": "branch",
  "enforcement": "active",
  "conditions": {
    "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] }
  },
  "rules": [
    { "type": "deletion" },
    { "type": "non_fast_forward" },
    {
      "type": "required_status_checks",
      "parameters": {
        "strict_required_status_checks_policy": false,
        "required_status_checks": [
          { "context": "<check name>", "integration_id": <app id> }
        ]
      }
    }
  ]
}
```

Add review rules only if the standards ask.

```sh
gh api -X POST repos/<owner/repo>/rulesets --input <path>/ruleset.json
```

A private repository on a free plan cannot have branch rules. Report it.

## 6. Read back and report

Verify each setting from GitHub, not from the command that set it:

```sh
gh api repos/<owner/repo> --jq .security_and_analysis
gh api repos/<owner/repo>/rules/branches/<branch>
gh pr checks <number> --required
gh api 'repos/<owner/repo>/codeowners/errors?ref=<ref>' --jq .errors
```

`<ref>` is `new-repo-setup` while the pull request is open, and the default
branch after.

Report:

- the pull request, and whether its required checks pass;
- each setting as **verified**, **not set** (with GitHub's reason) or
  **different** from the standard;
- what needs the user, such as installing the dependency update app. A
  configuration file alone updates nothing.

## 7. Merge and check

Merge the pull request only if the project's rules or the user allow it, with
the method they name (otherwise squash). If a file from step 3 could not be
added, ask the user before merging, even when merging is otherwise allowed: a
later run adds no files. Some agents block writes to package manager settings
such as `bunfig.toml`, so name the file and ask the user to allow it or add it.
Never write it another way. Then watch the default branch's runs
on the merge commit and read CODEOWNERS errors again:

```sh
gh pr view <number> -R <owner/repo> --json mergeCommit
gh run list -R <owner/repo> --commit <merge sha>
gh run watch <run id> -R <owner/repo> --exit-status
```

Fix failures in a new pull request and report them.

On a second run with nothing to do, say "no changes" and write nothing: no
commit, push, pull request or settings call.
