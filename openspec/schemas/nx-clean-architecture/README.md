# nx-clean-architecture schema

This folder is the installable unit. Tests, examples and repository notes are not runtime dependencies.

## Resolve guidance

Instructions name files relative to `openspec/schemas/nx-clean-architecture/`. `references/` is not loaded automatically. Read only the guides selected for the current change type, platform and task. If a required file is missing, report its path and pause the affected work.

## Outputs

| Artifact | Path |
| --- | --- |
| proposal | `proposal.md` |
| impact | `impact.md` |
| specs | `specs/**/spec.md` |
| design | `design.md` |
| verification | `verification.md` |
| tasks | `tasks.md` |

`apply.requires` lists all six IDs. `apply.tracks` is `tasks.md`.

## Local overrides

Keep consumer-specific paths, service names and extra constraints in `openspec/config.yaml`. Do not edit this folder for one workspace unless you intend to fork the schema.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Change still uses `spec-driven` | `openspec/config.yaml` must select `nx-clean-architecture`. `openspec new change` should omit `--schema` when testing that selection |
| Validation fails after an upstream update | Fork the new upstream schema under a temporary name and compare it with this folder before replacing files |
| Instructions mention a missing reference | Restore the named file under `references/`. Do not invent the missing rule |
| A required check has no target | Record `BLOCKED`. Do not treat the missing target as passed |
| Specs are `skipped` | Confirm `skip_specs: true` and the absence of delta files |
