# projects

Reads the status of one or more GitHub Projects with the `gh` CLI: counts by
Status, then every item not Done. It never writes.

Ask your agent "how is project 4 going?", or run it yourself:

```sh
bun skills/projects/scripts/status.ts <owner> [number...]
```
