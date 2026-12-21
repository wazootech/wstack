## Overview

This pull request introduces a pivotal improvement to the way in which the link script behaves, and I wanted to take a moment to walk through all of the changes in detail so that reviewers have the full picture before they take a look at the diff itself.

Previously, when you ran `bun run link`, the script would immediately go ahead and create links in your home folder without giving you any kind of chance to see what it was about to do, which some people might find a little bit surprising. With this change, you can now pass a `--dry-run` flag, which serves as a preview mode, highlighting exactly which links would be created without actually creating any of them on your machine.

It is also crucial to note that the script still never replaces anything that already exists, and that it now exits with status 1 when it has to skip a path, which means that any automation that currently ignores skipped paths could start failing after this is merged. I have tested this on Windows but I have not had the chance to test it on macOS yet. Could one of the reviewers please try it on macOS before we merge it? The background discussion can be found at https://github.com/wazootech/wstack/issues/20 for anyone who is interested.

In summary, I hope this helps make the linking process a lot safer for everyone. Let me know what you think!
