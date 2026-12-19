# nx-clean-architecture

Portable OpenSpec schema for one business change across an Nx and pnpm workspace.

Verified CLI baseline: OpenSpec 2.4.1. Schema commands are experimental on that version.

## Quick path

1. Copy `openspec/schemas/nx-clean-architecture/` into the consumer at the same relative path.
2. Set `schema: nx-clean-architecture` in `openspec/config.yaml`. Keep any other existing keys.
3. Run `openspec schema which nx-clean-architecture` and `openspec schema validate nx-clean-architecture`.
4. Create a change with `openspec new change <name>`. Do not pass `--schema` when the consumer config already selects this schema.
5. Request artifacts in order: proposal, impact, specs, design, verification, tasks.

## Change types

Use one type per objective: `bootstrap`, `feature`, `bugfix`, or `refactor`.

When observable behavior does not change, explain why in the proposal, set `skip_specs: true` in the change's `.openspec.yaml`, and create no delta files. OpenSpec 2.4.1 then reports specs as `skipped`.

## Status words

| Status | Meaning |
| --- | --- |
| `ready` | The artifact can be written |
| `blocked` | A prerequisite artifact is missing |
| `skipped` | Specs were omitted through `skip_specs: true` |
| `done` | The artifact file exists |
| `all_done` | Tracked tasks are checked |

File existence is not approval and not evidence. Pause for scope approval after proposal and impact, for implementation approval after the remaining artifacts, and for archive approval after the recorded checks.

## Examples

Reviewed plans, not successful runs:

- `examples/changes/change-email/` — feature with a `customer-email` delta
- `examples/changes/extract-mapper/` — refactor that requires `skip_specs: true` and no `specs/` directory

## Local checks

```sh
node --test
openspec schema validate nx-clean-architecture
```

## Compatibility

See `CHANGELOG.md` and `openspec/schemas/nx-clean-architecture/README.md`. Acceptance outcomes are in `docs/validation/nx-clean-architecture.md`. The ten scenarios have recorded successful results. v1 is not tagged or published.
