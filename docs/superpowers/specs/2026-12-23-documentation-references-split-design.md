# Split documentation references

Date: 2026-12-23
Status: approved
Schema: `nx-clean-architecture` revision `17` → `18`

## Goal

Move workspace-documentation guidance out of `references/architecture/docs.md`. Create `references/documentation/` with a short index and one template file per Zensical page type. Agents still start from the index and open only the templates for pages the current change creates or updates.

Do not rewrite NEXUS pages. Do not change Zensical project layout, nav format, theme, tags, isolation or heading rules.

## Why

Revision 17 put eight page templates into `architecture/docs.md`. That file is now about 280 lines and mixes project setup with page templates. A change that updates one Product page should not have to load every template.

## Decisions

| Topic | Decision |
| --- | --- |
| Section | `references/documentation/`, sibling of `architecture/`, `conventions/` and `testing/`. |
| Index | `references/documentation/docs.md` keeps project, layout, nav, theme, writing rules, first creation, related artifacts, tags, update rules and verification. |
| Templates | Eight files: `home.md`, `workspace.md`, `app-technical.md`, `app-engineering.md`, `app-product.md`, `service-technical.md`, `service-engineering.md`, `service-product.md`. |
| Old path | Delete `references/architecture/docs.md`. |
| Routing | Schema instructions, change-type guides, quality gates, README and tests point at `references/documentation/docs.md`. |
| Read rule | Always read `documentation/docs.md`. Then read only the templates for pages this change creates or updates. |
| Revision | Bump to `18`. Revision `17` remains the uncommitted templates-in-`docs.md` change. |
| Out of scope | Rewriting NEXUS. Changing heading rules, nav format or verification outcomes. |
| Commit | Do not commit unless the user asks. |

## Layout

```text
references/
├── architecture/
│   ├── design-system.md
│   ├── events.md
│   ├── frontend.md
│   ├── microservices.md
│   ├── monorepo.md
│   └── packages.md
└── documentation/
    ├── docs.md
    ├── home.md
    ├── workspace.md
    ├── app-technical.md
    ├── app-engineering.md
    ├── app-product.md
    ├── service-technical.md
    ├── service-engineering.md
    └── service-product.md
```

## Index — `documentation/docs.md`

Keep these sections from the current `architecture/docs.md`:

- Project
- Layout
- Theme
- First creation
- Related artifacts
- Tags and isolation
- When to update pages
- Verification

Replace Content with shared writing rules and this table:

| Page | Path | Template |
| --- | --- | --- |
| Home | `docs/content/index.md` | [home.md](home.md) |
| Workspace | `docs/content/workspace/index.md` | [workspace.md](workspace.md) |
| App technical | `docs/content/apps/<app-name>/technical/index.md` | [app-technical.md](app-technical.md) |
| App engineering | `docs/content/apps/<app-name>/engineering/index.md` | [app-engineering.md](app-engineering.md) |
| App product | `docs/content/apps/<app-name>/product/index.md` | [app-product.md](app-product.md) |
| Service technical | `docs/content/microservices/<service-name>/technical/index.md` | [service-technical.md](service-technical.md) |
| Service engineering | `docs/content/microservices/<service-name>/engineering/index.md` | [service-engineering.md](service-engineering.md) |
| Service product | `docs/content/microservices/<service-name>/product/index.md` | [service-product.md](service-product.md) |

The index states: when a change creates or updates a Zensical page, read the matching template. Do not open unused templates.

`Read when` stays: `docs/` is missing or this change may affect Zensical pages.

## Template files

Each template file contains:

1. A title
2. `Read when documentation/docs.md selects this page.`
3. The destination path
4. The page-specific rule already written under that template in revision 17
5. The Markdown template block from revision 17, unchanged

Move the current templates without rewriting their headings or placeholder sentences.

## Path updates

Replace every runtime reference to `references/architecture/docs.md` or `architecture/docs.md` with `references/documentation/docs.md` or `documentation/docs.md`.

Relative links:

- From `references/architecture/*.md` and `references/change-types/*.md`: `../documentation/docs.md`
- From `references/testing/quality-gates.md`: `../documentation/docs.md`
- From `references/README.md`: `documentation/docs.md`

Update at least:

- `openspec/schemas/nx-clean-architecture/schema.yaml`
- `openspec/schemas/nx-clean-architecture/references/README.md`
- `openspec/schemas/nx-clean-architecture/references/architecture/monorepo.md`
- `openspec/schemas/nx-clean-architecture/references/architecture/packages.md`
- `openspec/schemas/nx-clean-architecture/references/change-types/bootstrap.md`
- `openspec/schemas/nx-clean-architecture/references/change-types/feature.md`
- `openspec/schemas/nx-clean-architecture/references/change-types/bugfix.md`
- `openspec/schemas/nx-clean-architecture/references/change-types/refactor.md`
- `openspec/schemas/nx-clean-architecture/references/testing/quality-gates.md`
- `openspec/schemas/nx-clean-architecture/README.md`
- `tests/guidance.test.mjs`
- `tests/install.test.mjs`

Schema instructions that currently say to read `references/architecture/docs.md` also say: after that index, read only the templates `docs.md` selects for pages this change creates or updates.

## Tests and revision

- Set `schema.yaml` `version` to `18`.
- `tests/install.test.mjs` asserts `references/documentation/docs.md` exists and `references/architecture/docs.md` does not.
- `tests/guidance.test.mjs` reads the new index path. Project, nav, theme and verification assertions stay on `docs.md`. Template heading assertions move to the matching template file. Assert each of the eight template files exists.
- Prompt routing asserts `references/documentation/docs.md`.
- Update `CHANGELOG.md` for schema revision `18`.
- Keep approval gates, the eight-artifact graph, checker and archive wrapper unchanged.

## Files

Create:

- `openspec/schemas/nx-clean-architecture/references/documentation/docs.md`
- `openspec/schemas/nx-clean-architecture/references/documentation/home.md`
- `openspec/schemas/nx-clean-architecture/references/documentation/workspace.md`
- `openspec/schemas/nx-clean-architecture/references/documentation/app-technical.md`
- `openspec/schemas/nx-clean-architecture/references/documentation/app-engineering.md`
- `openspec/schemas/nx-clean-architecture/references/documentation/app-product.md`
- `openspec/schemas/nx-clean-architecture/references/documentation/service-technical.md`
- `openspec/schemas/nx-clean-architecture/references/documentation/service-engineering.md`
- `openspec/schemas/nx-clean-architecture/references/documentation/service-product.md`

Delete:

- `openspec/schemas/nx-clean-architecture/references/architecture/docs.md`

Modify the path-update list above, `schema.yaml` `version`, and `CHANGELOG.md`.

`schemas/nx-clean-architecture` is a symlink to `openspec/schemas/nx-clean-architecture/` and stays aligned.

Do not modify NEXUS, `bin/check-change.mjs`, `bin/archive-change.mjs` or `install.sh`.
