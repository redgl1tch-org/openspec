# OpenSpec contract and compatibility notes

This reference summarizes the current official OpenSpec documentation consulted when this skill was authored. The installed CLI is authoritative for the target project: always inspect `openspec version` and use `--help` before relying on version-sensitive behavior.

Official documentation:

- Schema field contract: https://openspec.dev/docs/schemas/schema-yaml
- Schema customization: https://openspec.dev/docs/customize-schemas
- Project config: https://openspec.dev/docs/configuration/config-yaml
- CLI: https://openspec.dev/docs/cli
- Skills: https://openspec.dev/docs/skills
- Spec-driven schema: https://openspec.dev/docs/schemas/spec-driven

## Schema layout and resolution

Project schemas normally live at:

```text
openspec/schemas/<schema-name>/
  schema.yaml
  templates/
    <one-template-per-artifact>.md
  references/          # optional convention; not auto-loaded by OpenSpec
```

OpenSpec resolves schemas in precedence order from project, user-level schema directory, then package schemas. A project schema with the same name shadows lower-priority copies. Use `openspec schema which <name>` to see the resolved path and shadows. The directory name is the lookup key; `name` in `schema.yaml` is metadata and should still be kept consistent for maintainability.

## `schema.yaml` top-level contract

| Field | Contract | Optimization note |
|---|---|---|
| `name` | Required non-empty string | Keep aligned with directory name. |
| `version` | Required positive integer; schema revision metadata | Do not imply it changes runtime behavior. |
| `description` | Optional string shown by `openspec schemas` | Make it concise and specific. |
| `artifacts` | Required non-empty list | Avoid adding artifacts without a downstream consumer. |
| `apply` | Optional implementation settings | Omit if defaults fit. |

Artifact fields:

| Field | Contract | Optimization note |
|---|---|---|
| `id` | Required unique non-empty string | Stable identifier used by dependencies, rules, commands. |
| `generates` | Required relative path or glob under the change folder | Avoid absolute paths and `..`; ensure output paths are unambiguous. |
| `description` | Required string used to label the artifact in instructions | Say what it produces; do not restate all rules. |
| `template` | Required relative path under schema `templates/` | Must resolve to an existing template; no absolute paths or `..`. |
| `instruction` | Optional artifact-specific guidance | Keep operational and distinct from template content. |
| `requires` | Optional list of artifact IDs; defaults to empty | Must reference existing artifacts and form a DAG. |

`generates` supports glob patterns. OpenSpec uses output existence to establish artifact completion: a literal path is complete when the file exists; a glob is complete when it matches at least one file. This is a structural signal, not semantic document validation.

`requires` controls planning readiness. Every referenced ID must exist, duplicate IDs and cycles are invalid. When several artifacts are ready, their order in the `artifacts` list determines which one OpenSpec returns first.

## Apply settings

| Field | Contract | Optimization note |
|---|---|---|
| `requires` | Required, non-empty list when the `apply` block is present | Choose the artifacts that must exist before implementation starts. |
| `tracks` | Optional relative path or glob for Markdown task files | When progress attribution is expected, match the associated task artifact's `generates` value exactly. |
| `instruction` | Optional guidance given when apply is ready | Focus on implementation and verification, not planning prose. |

`apply.requires` is a separate gate from artifact-level `requires`. `apply.tracks` may read task checkbox items from one or more files. If its string does not exactly match an artifact's `generates` string, validation can warn and OpenSpec may not attribute progress to that artifact even if a glob finds the file.

## Project configuration injection

The project config is `openspec/config.yaml`.

| Field | Purpose | Scope / caution |
|---|---|---|
| `schema` | Selects the workflow schema | Check schema resolution, CLI overrides, and per-change metadata. |
| `context` | Free-text project context | Injected into every artifact's instructions and supplied to apply/archive. Keep truly global. |
| `rules` | Map of artifact ID to extra rules | Added only for the matching artifact. Use for scoped constraints. |
| `operations` | Guidance for operations | Current docs describe apply/archive guidance; inspect installed version. |
| `references` | Stores whose specs are indexed into instructions | Current docs describe an index with id, summary, and fetch command; spec content is not inlined. Verify version-specific behavior. |
| `skillsScope` | Records project/global ownership of OpenSpec skills | Do not change unless intentionally managing OpenSpec skill installation scope. |
| `lifecycle` | Actions attached to workflow hooks | Use for discrete checkpoint actions, not long static guidance. |
| `presets`, `store` | Additional project workflow/store settings | Out of scope unless directly relevant to the target schema; inspect current docs. |

Do not assume `context`, `rules`, `operations`, and `lifecycle` are interchangeable. Put a rule in the narrowest supported scope so unrelated agents/phases do not receive it.

## CLI validation and inspection

Common current commands (check `--help` first):

```bash
openspec version
openspec schemas
openspec schema which <schema-name>
openspec schema validate <schema-name> --verbose
openspec schema validate <schema-name> --json
openspec templates
openspec instructions create --schema <schema-name>
openspec instructions <artifact-id> --change <change-id>
openspec instructions apply --change <change-id>
```

`openspec schema validate` checks schema parse/shape, artifact IDs, dependencies/cycles, `apply.requires`, and referenced templates. It does not establish semantic quality. Current docs also identify limitations such as unknown/misspelled YAML keys not necessarily being caught. Treat warnings as review items, not as proof that the schema is perfect.

`openspec instructions` is useful for inspecting the assembled, phase-specific instructions that agents receive. Use an isolated representative change for change-scoped commands and avoid mutating real changes only for measurement.

## Important non-features and safeguards

- Do not assume arbitrary auxiliary files are automatically injected. A local `references/` directory is only a storage convention unless an instruction, skill, or supported loader reads it.
- Do not invent a generic `optional` or conditional-artifact field. For distinct workflows, use separate schemas unless the installed version documents another mechanism.
- Do not assume schema `version` enables migrations or runtime compatibility selection.
- Do not treat successful `schema validate` as proof that content quality, cross-file references, template intent, or task quality is correct.
- Do not edit built-in package schemas in place. Fork/copy them into a project or user schema location first.

## Task parallelization boundary

The schema-level `artifacts[].requires` field defines dependencies between planning artifacts. It forms an artifact readiness DAG; it does not dispatch those artifacts to simultaneous agents.

OpenSpec apply tracking reads Markdown checkbox tasks from `apply.tracks` and reports progress. It does not natively interpret arbitrary task `depends_on`, `reads`, `writes`, `owner`, or `parallel_group` metadata as a scheduler, and it does not launch worker agents or resolve code merge conflicts. Such metadata is an application convention for a consuming agent runtime/orchestrator, not a `schema.yaml` feature. Keep the Markdown checklist compatible with OpenSpec tracking.

## Stores and parallel worktrees

OpenSpec v2.4.0 introduced dedicated store checkouts; the v2.4.2 release is the latest listed in the official GitHub releases as of 2026-12-22. For a project configured to use an OpenSpec store, the following map form selects a separate store checkout for each Git worktree/clone:

```yaml
store:
  id: team-plans
  checkout: dedicated
```

`shared` is the default. `dedicated` isolates the store checkout for each worktree/clone so parallel sessions do not write to the same planning-store checkout. It does not create source-code worktrees, schedule implementation tasks, prevent source code conflicts, or perform branch synchronization/merging. Code workspace isolation and store checkout isolation are separate concerns. Branches in the code repository and the store repository need not match.

Before recommending this setting, check `openspec version`, `openspec/config.yaml`, the store setup, and the documentation for the installed version. Older CLI versions do not support the map form. Refresh OpenSpec's installed skills when upgrading, following the installed version's official update guidance.

Official references:

- Schema task/artifact contract: https://openspec.dev/docs/schemas/schema-yaml
- Default artifact DAG: https://openspec.dev/docs/schemas/spec-driven
- Stores and dedicated worktree checkouts: https://openspec.dev/docs/stores
- Release notes: https://github.com/Fission-AI/OpenSpec/releases
