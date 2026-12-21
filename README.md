# nx-clean-architecture

Portable OpenSpec schemas for consumer repositories. The current catalog contains `nx-clean-architecture`, a schema for one business change across an Nx and pnpm workspace. That schema is Angular applications, NestJS microservices, MikroORM, PostgreSQL, strict TypeScript, typed Result contracts, and Angular clients generated from OpenAPI. A TypeScript-only Nx workspace is not an open stack choice. Shared primitives live in `packages/shared/arch`. OpenAPI uses `@nestjs/swagger` and Angular clients use `ng-openapi`. MikroORM wiring lives under `src/core/persistence/`. Angular user-facing text uses `@angular/localize`. An Angular application is not created or extended with new UI until `packages/frontend/design-system` and primitive `packages/frontend/ui` exist. Workspace documentation uses Zensical in `docs/`.

Verified CLI baseline: OpenSpec 2.4.1. Schema commands are experimental on that version.

## Install

From the consumer repository root, on macOS or Linux:

```sh
curl -fsSL https://raw.githubusercontent.com/redgl1tch-org/openspec/main/install.sh | bash
```

The installer uses [Gum](https://github.com/charmbracelet/gum) for prompts, spinners, and a single completion summary. If `gum` is missing, it installs the latest release into `~/.local/bin`.

1. Installs or updates the latest OpenSpec CLI.
2. Asks which custom schema to install.
3. If the schema is `nx-clean-architecture` and the current directory is not an Nx workspace, asks for a required workspace name (gum, or `OPENSPEC_NX_NAME` when non-interactive), then runs `pnpx create-nx-workspace@latest <name> --preset=apps --pm=pnpm --nxCloud=skip --analytics=false --interactive=false` under a spinner and continues in the created workspace.
4. Runs `openspec init --tools none --no-animation` so OpenSpec does not write skills.
5. Quietly runs `npx skills add Fission-AI/OpenSpec --copy --skill '*' -p -y -q` so all OpenSpec skills install into the project for the default (detected) agents. For `nx-clean-architecture`, also installs the `design-system` and `ui-ux-pro-max` skills the same way. Skills stay in the project; the step uses a spinner and suppresses skills.sh noise.
6. Copies the selected schema, sets `schema:` in `openspec/config.yaml`, keeps any other existing keys, adds the `nx-clean-architecture` stack to `context` when that marker is missing, and writes `rules`, `operations` and `lifecycle` when those keys are absent.
7. Validates the installed schema.

Non-interactive overrides: `OPENSPEC_SCHEMA`, `OPENSPEC_SCHEMAS_REF`, `OPENSPEC_YES=1`, `OPENSPEC_NX_NAME` (required when creating an Nx workspace without a TTY prompt).

## Manual path

1. Copy `openspec/schemas/nx-clean-architecture/` into the consumer at the same relative path.
2. Merge `examples/config.yaml` into `openspec/config.yaml`. Keep any other existing keys. If `context:` already exists, keep it and add the stack block when the `nx-clean-architecture stack` marker is missing. Add `rules`, `operations` and `lifecycle` only when those keys are absent.
3. Install `npx skills add https://github.com/nextlevelbuilder/ui-ux-pro-max-skill --skill design-system --copy -p -y -q` and `npx skills add https://github.com/nextlevelbuilder/ui-ux-pro-max-skill --skill ui-ux-pro-max --copy -p -y -q`.
4. Run `openspec schema which nx-clean-architecture` and `openspec schema validate nx-clean-architecture`.
5. Create a change with `openspec new change <name>`. Do not pass `--schema` when the consumer config already selects this schema.
6. Request artifacts in order: proposal, impact, scope-approval, specs, design, verification, tasks, implementation-approval. The CLI blocks later work until `scope-approval.md` and `implementation-approval.md` exist. Apply runs `bin/check-change.mjs` and archive uses `bin/archive-change.mjs` from the installed schema path.

## Preset path

OpenSpec 2.4 can link this repository as a preset collection:

```sh
openspec preset add nx-clean-architecture https://github.com/redgl1tch-org/openspec
```

`openspec preset add` records the collection commit in `openspec/config.yaml`. After the first published revision, pin that SHA if you need a reproducible install. The collection schema lives at `schemas/nx-clean-architecture` and points at `openspec/schemas/nx-clean-architecture`.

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

File existence is not approval and not evidence. The CLI stays blocked until `scope-approval.md` exists after proposal and impact, and until `implementation-approval.md` exists after the remaining planning artifacts. Write those files only after a human explicitly approves. Pause for archive approval after the recorded checks. Archive stays advisory through `operations.archive` and the `review-verification` lifecycle action.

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
