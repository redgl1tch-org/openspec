# Zensical workspace documentation

Date: 2026-12-21
Status: approved
Schema: `nx-clean-architecture` revision `7` → `8`

## Goal

Teach `nx-clean-architecture` that every consumer workspace documents itself in one Zensical Nx project at `docs/`. Do not scaffold a Zensical site in this schema repository. Do not tag, publish or deploy.

## Why

The schema currently mentions documentation only as package READMEs, Storybook for `packages/frontend/ui`, and a generic tasks rule that each group lands its own docs. `references/architecture/monorepo.md` has no documentation project. Impact, design, verification and apply never require a docs site, so agents leave workspace, product and engineering knowledge scattered.

## Decisions

| Topic | Decision |
| --- | --- |
| Generator | Zensical. Do not choose MkDocs, VitePress, Docusaurus or another stack. |
| Location | One Nx project named `docs` with root `docs/`. Not `packages/docs`. |
| Audience | Engineering and product documentation in the same site. |
| Language | English for every Zensical page, matching `references/conventions/naming.md`. |
| Prerequisite | If `docs/` is missing, the current change creates or reuses it. Do not pick another generator. |
| Updates | When a change touches an app, a microservice or the workspace, assess whether pages must change. Update only when needed. |
| Libraries | No per-library product section. Shared libraries, design system and global setup live under `docs/content/workspace/`. |
| Toolchain | Python and `uv` stay inside `docs/`. The rest of the workspace stays on pnpm, Nx, Angular, NestJS, MikroORM and PostgreSQL. |
| Generation | Markdown is written by hand. Do not generate pages from OpenAPI in this revision. |
| Copies | Edit `openspec/schemas/nx-clean-architecture/`. `schemas/nx-clean-architecture` is a symlink to that folder and stays aligned. Do not replace the symlink with a copy. |
| Commit | Do not commit unless the user asks. |

## Project layout

```text
docs/
├── project.json
├── package.json
├── pyproject.toml
├── uv.lock
├── zensical.toml
├── content/
│   ├── index.md
│   ├── workspace/
│   ├── apps/<app-name>/
│   │   ├── technical/
│   │   ├── engineering/
│   │   └── product/
│   └── microservices/<service-name>/
│       ├── technical/
│       ├── engineering/
│       └── product/
└── site/
```

- `zensical.toml` sets `docs_dir` to `content` and `site_dir` to `site`. The project root is already `docs/`, so the Zensical default `docs_dir = docs` is forbidden.
- `site/`, `.venv/` and other generated Python or Zensical output stay gitignored.
- `package.json` exists so Nx and pnpm can discover the project. Scripts delegate to `uv` and `zensical`.
- Nx targets: `serve` runs `zensical serve`; `build` runs `zensical build`.
- Add `docs` to `pnpm-workspace.yaml`.

`references/architecture/monorepo.md` adds `docs/` beside `apps/`, `microservices/` and `packages/`.

## Content rules

Write pages in English.

| Path | Contents |
| --- | --- |
| `docs/content/index.md` | Site home. Point to workspace, apps and microservices. |
| `docs/content/workspace/` | Monorepo setup, contribution, `packages/shared/*`, `packages/frontend/*`, `packages/backend/*`, design system and `packages/frontend/ui`. |
| `.../technical/` | Architecture, consumed or published APIs, contracts, events and persistence as they apply to that project. |
| `.../engineering/` | Setup, tests and contribution for that app or service. |
| `.../product/` | Usage of that app, or observable service behavior for a person who uses or integrates it. |

Zensical navigation follows the same tree: Workspace, then each app, then each microservice.

When the project is first created, the minimum content is `index.md` and `workspace/`. Add `apps/<app-name>/` or `microservices/<service-name>/` when that project already exists or is created in the same change.

Package READMEs stay required. Storybook stays required for `packages/frontend/ui`. Zensical replaces neither.

OpenAPI stays generated with `@nestjs/swagger` in each service. A technical page may summarize or link that contract. It does not replace it.

## When to create or update

Impact cites whether `docs/` exists, with workspace evidence.

Create or reuse `docs/` in the current change when it is missing. This is a workspace prerequisite, including backend-only changes.

Assess a documentation update when the change touches an Angular app, a NestJS microservice, shared libraries, the design system, or workspace setup.

Update the matching pages when any of these change:

- observable product behavior
- a public contract
- setup or the way a person works in that project

A pure internal refactor may leave pages unchanged. Record that decision in impact or design, and in verification as `NOT_APPLICABLE` with the reason.

Each task group that changes documentation lands those page edits in the same group. Do not collect documentation into a final group. A final group remains integration checks only.

## Tags and boundaries

`docs` declares:

- `platform:docs`
- `type:docs`
- `scope:shared`

- No application, microservice or library imports `docs`.
- `docs` imports no application, microservice or library.
- `@nx/enforce-module-boundaries` treats `platform:docs` as isolated from frontend, backend and shared code projects.

Python, `uv` and Zensical are a documented stack exception limited to `docs/`. Schema instructions still forbid asking which application framework, ORM or database to use.

## Verification and failures

When a change creates `docs/` or updates pages, verification includes a build check that starts at `PENDING`. The expected command is `pnpm nx build docs`, or the project's actual `build` target if the workspace named it differently. Confirm the target exists before treating a missing command as passed.

If pages changed, the check names the `docs/content/` paths that had to change.

If documentation was assessed and left unchanged, record `NOT_APPLICABLE` with the reason. Do not invent a successful build.

| Condition | Result |
| --- | --- |
| `uv`, Python, Zensical or the `build` target is missing | `BLOCKED` |
| `zensical build` or `pnpm nx build docs` fails | `FAILED` |
| `references/architecture/docs.md` is missing | Report the path and pause the affected work |
| Docs were correctly left unchanged | `NOT_APPLICABLE` with reason |

Apply does not claim completion while a mandatory docs check is `PENDING`, `BLOCKED` or `FAILED`.

## Schema surface

Add `references/architecture/docs.md` with the layout, content tree, tags, toolchain, create-or-reuse rule and update rule.

Route that file from:

- proposal, through the matching change-type guide
- impact, with `monorepo.md`, `packages.md`, `design-system.md`, `events.md` and `dependencies.md`
- design, when the change creates `docs/` or may update pages
- verification and apply, when docs work is in scope

Update these existing files so they name `docs/` and Zensical instead of leaving documentation unspecified:

- `schema.yaml` revision `8`
- `references/architecture/monorepo.md`
- `references/architecture/packages.md` only to keep README rules and point workspace docs at `docs.md`
- `references/conventions/dependencies.md`
- `references/conventions/naming.md`, stating that Zensical pages are English
- `references/change-types/bootstrap.md`, `feature.md`, `bugfix.md`, `refactor.md`
- `references/testing/quality-gates.md`. Do not add `references/testing/docs.md`
- templates `impact.md`, `design.md`, `verification.md`, `tasks.md`
- schema `README.md`, repository `README.md`, `examples/config.yaml`, `presets/nx-clean-architecture.yaml`, `CHANGELOG.md`
- `tests/guidance.test.mjs` and `tests/install.test.mjs` so the new reference is installed and routed
- Leave `tests/acceptance.md` and `docs/validation/nx-clean-architecture.md` unchanged. Those records describe revision `7` and earlier runs

Keep the eight-artifact graph, approval gates, checker and archive wrapper unchanged.

Consumer `context` records that workspace documentation uses Zensical in `docs/`. Do not ask which documentation generator to use.

## Out of scope

- Creating a Zensical site in this schema repository
- Publishing or hosting the generated site
- Generating Markdown from OpenAPI or source code
- Replacing package READMEs or Storybook
- Installing Python, `uv` or Zensical from `install.sh` in this revision; the agent plans that work when `docs/` is missing
- Changing `bin/check-change.mjs` or `bin/archive-change.mjs`
- Re-running AC-001 through AC-010
- `TODO.md`
- Tagging, publishing or deploying

## Success

- A consumer change that finds no `docs/` plans the Zensical project at `docs/` instead of inventing another docs path or generator.
- Impact cites whether `docs/` exists.
- Apps and microservices have technical, engineering and product sections; libraries are documented under workspace.
- A change that alters observable behavior, a public contract or setup updates the matching pages in the same task group and builds `docs`.
- A change that needs no page update records that decision and does not fake a docs build.
- `schemas/nx-clean-architecture` remains a symlink to `openspec/schemas/nx-clean-architecture/`.
- `node --test` and `openspec schema validate nx-clean-architecture` pass.

## Review checklist

- [ ] `docs/` is the only documentation project path
- [ ] Zensical is the only documentation generator
- [ ] Content tree matches workspace / app / microservice rules
- [ ] Update rule assesses need instead of rewriting pages on every touch
- [ ] Python stays isolated to `docs/`
- [ ] Out of scope excludes site hosting, OpenAPI page generation and installer work
