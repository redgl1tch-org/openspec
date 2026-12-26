# nx-clean-architecture schema

[![nx-clean-architecture](https://github.com/redgl1tch-org/openspec/actions/workflows/nx-clean-architecture.yml/badge.svg)](https://github.com/redgl1tch-org/openspec/actions/workflows/nx-clean-architecture.yml)

This folder is the installable schema unit. The four engineer skills live in the sibling `skills/` Nx project and are copied into the consumer with this schema. Tests, examples and repository notes are not runtime dependencies.

## Contents

- [Stack and workspace rules](#stack-and-workspace-rules)
- [Install](#install)
- [Configure OpenSpec](#configure-openspec)
- [Plan and implement changes](#plan-and-implement-changes)
- [Examples](#examples)
- [Validate and troubleshoot](#validate-and-troubleshoot)

## Stack and workspace rules

| Area | Tools, libraries and frameworks | Use |
| --- | --- | --- |
| Workspace | Nx, pnpm | Monorepo and package management |
| Language and quality | Strict TypeScript, ESLint, Prettier | Application code and workspace checks |
| Frontend | Angular 22, `@angular/localize` | Applications and user-facing localization |
| UI | `packages/frontend/design-system`, `packages/frontend/ui`, Storybook | Shared design tokens and primitive components |
| Backend and persistence | NestJS 12, MikroORM 7, PostgreSQL | Microservices and relational persistence |
| API contracts and clients | `@nestjs/swagger`, OpenAPI, `ng-openapi` | Generate service contracts and Angular clients |
| Architecture | Typed `Result` contracts | Represent expected success and failure; reuse `packages/shared/arch` or an existing equivalent |
| Testing | Nx project `test` targets, Testcontainers, Playwright | Unit tests, PostgreSQL integration tests, and browser e2e |
| Documentation | Zensical, Python, `uv` | Workspace documentation under `docs/` |
| Events | Redis transporter | Only when events are needed and the workspace has no broker |

Vitest or Jest follows the runner already configured for each Nx project; do not introduce a second runner. Domain work uses `frontend-engineer`, `backend-engineer`, `workspace-engineer` and `art-director`. `design-system` and `frontend-design` are supporting skills: `art-director` uses `design-system`; `frontend-engineer` uses `frontend-design`.

Do not ask which framework or database to use. Reuse generated clients. Keep service-wide MikroORM wiring under `src/core/persistence/`. Prove integration and e2e against PostgreSQL with Testcontainers where the service owns persistence. A TypeScript-only Nx workspace still uses this stack; missing plugins or projects are work to plan.

Do not create or extend Angular UI until `packages/frontend/design-system` and `packages/frontend/ui` exist. Consult `art-director`. Keep `packages/frontend/ui` limited to primitive components and include the minimum primitive catalog. Frontend interface tasks use `frontend-engineer` and `frontend-design`. If a required skill is missing, report the path or install command and pause.

Angular modules compose with `provide-<module>.ts`. Pages live under `apps/<app>/src/app/pages/<page>/`. Nest and Angular feature code lives under `modules/<module>/`. Nest unit tests follow the project's Nx `test` target. Events belong to `backend-engineer`. Redis is the default broker only when a change needs events and the workspace has none. Workspace documentation uses Zensical in `docs/`. Consult `workspace-engineer`. Do not create `packages/docs` or choose another generator.

## Install

From the consumer repository root, on macOS or Linux:

```sh
curl -fsSL https://raw.githubusercontent.com/redgl1tch-org/openspec/main/packages/nx-clean-architecture/installer/install.sh | bash
```

Select `nx-clean-architecture` when prompted. The installer:

1. Installs or updates the latest OpenSpec CLI.
2. Creates an Nx workspace when the current directory is not already one.
3. Runs `openspec init --tools none --no-animation`.
4. Installs the OpenSpec, `design-system`, and `frontend-design` skills and adds the installed skill paths to `.gitignore`.
5. Copies this schema and the four engineer skills into `.agents/skills/`, updates `schema:` in `openspec/config.yaml`, preserves existing keys, and adds this schema's stack and guidance where absent.
6. Adds the public `@nx-clean-architecture/plugin` GitHub Release tarball as a development dependency. GitHub Packages authentication is not required.
7. Validates the installed schema.

For a non-interactive install, set `OPENSPEC_SCHEMA=nx-clean-architecture`, `OPENSPEC_SCHEMAS_REF` to the desired repository ref, and `OPENSPEC_YES=1`. Set `OPENSPEC_NX_NAME` when the installer must create an Nx workspace.

OpenSpec 2.4.1 is the verified CLI baseline. Schema commands are experimental on that version.

## Configure OpenSpec

### Preset

OpenSpec 2.4 can link this repository as a preset collection:

```sh
openspec preset add nx-clean-architecture https://github.com/redgl1tch-org/openspec
```

`openspec preset add` records the collection commit in `openspec/config.yaml`. After the first published revision, pin that SHA for a reproducible install. The collection schema lives at `schemas/nx-clean-architecture` and points to this project at `packages/nx-clean-architecture/schema`. Preset add does not copy the four engineer skills. Use `packages/nx-clean-architecture/installer/install.sh`, or copy `packages/nx-clean-architecture/skills/<name>/` to `.agents/skills/<name>/`.

### Resolve guidance

Resolve the installed schema directory with `openspec schema which nx-clean-architecture --json` and read shared `references/` relative to its `path`. `references/` is not loaded automatically. Consult the skill named for the current change type, platform and task. `references/README.md` is a routing index for humans and agents. If a required skill or file is missing, report its path and pause the affected work.

The full stack lives in consumer `openspec/config.yaml` `context`, or in the `nx-clean-architecture` preset. Schema instructions assume that stack.

### Local overrides

Keep consumer-specific paths, service names and extra constraints in `openspec/config.yaml`. Record the stack in `context` so an empty workspace still declares it. Keep archive review in `operations.archive` and the `review-verification` lifecycle action. Do not edit this folder for one workspace unless you intend to fork the schema.

## Plan and implement changes

### Change types

Use one type per objective: `bootstrap`, `feature`, `bugfix`, or `refactor`.

When observable behavior does not change, explain why in the proposal, set `skip_specs: true` in the change's `.openspec.yaml`, and create no delta files. OpenSpec 2.4.1 then reports specs as `skipped`.

### Status words

| Status | Meaning |
| --- | --- |
| `ready` | The artifact can be written |
| `blocked` | A prerequisite artifact is missing |
| `skipped` | Specs were omitted through `skip_specs: true` |
| `done` | The artifact file exists |
| `all_done` | Tracked tasks are checked |

File existence is not approval and not evidence. The CLI stays blocked until `scope-approval.md` exists after proposal and impact, and until `implementation-approval.md` exists after the remaining planning artifacts. Write those files only after a human explicitly approves. Pause for archive approval after the recorded checks. Archive stays advisory through `operations.archive` and the `review-verification` lifecycle action.

### Outputs and approval gates

| Artifact | Path |
| --- | --- |
| proposal | `proposal.md` |
| impact | `impact.md` |
| scope-approval | `scope-approval.md` |
| specs | `specs/**/spec.md` |
| design | `design.md` |
| verification | `verification.md` |
| tasks | `tasks.md` |
| implementation-approval | `implementation-approval.md` |

`apply.requires` lists all eight IDs. `apply.tracks` is `tasks.md`. Specs and design stay `blocked` until `scope-approval.md` exists. Apply stays `blocked` until `implementation-approval.md` exists, even when `tasks.md` already has checkboxes. Write those approval files only after a human explicitly approves. OpenSpec checks file existence; it does not read the approval contents. This schema adds `bin/check-change.mjs`, `bin/check-tasks.mjs` and `bin/archive-change.mjs`. The planning check validates approval contents when those files exist. `check-tasks.mjs` validates TASK IDs, `Skill`, dependencies, cycles and same-wave write conflicts. Archive through the wrapper also requires verification results with no `PENDING`, `BLOCKED` or `FAILED`. Native `openspec archive --yes` still bypasses the wrapper.

OpenSpec does not dispatch workers. `tasks.md` records serial, parallel or hybrid waves so an agent runtime can run independent work. Follow `references/parallelization.md`. Each tracked task records exactly one `Skill`: `frontend-engineer`, `backend-engineer`, `workspace-engineer` or `art-director`. Apply loads that skill for the task.

Each tracked task is one Conventional Commit whose scope is the Nx project name. After `Verify` passes, record evidence, check the task, then commit only that task's files before the next task. Follow `references/conventions/git.md`. Workers do not commit on the shared change branch. The coordinator commits each integrated task separately and does not squash a wave.

## Examples

Reviewed plans, not successful runs:

- `packages/nx-clean-architecture/schema/tests/openspec/examples/changes/change-email/` — feature with a `customer-email` delta
- `packages/nx-clean-architecture/schema/tests/openspec/examples/changes/extract-mapper/` — refactor that requires `skip_specs: true` and no `specs/` directory

## Validate and troubleshoot

### Local checks

```sh
node --test
openspec schema validate nx-clean-architecture
```

### Compatibility

See `CHANGELOG.md` and `docs/validation/nx-clean-architecture.md`. The ten recorded acceptance scenarios passed on the verified baseline. v1 is not tagged or published.

### Troubleshooting

| Symptom | Check |
| --- | --- |
| Change still uses `spec-driven` | `openspec/config.yaml` must select `nx-clean-architecture`. `openspec new change` should omit `--schema` when testing that selection |
| Validation fails after an upstream update | Fork the new upstream schema under a temporary name and compare it with this folder before replacing files |
| Instructions mention a missing reference or skill | Restore the named schema file or copy `skills/<name>/` to `.agents/skills/<name>/`. Do not invent the missing rule |
| An agent asks which framework or database to use | The schema stack is Angular, NestJS, MikroORM and PostgreSQL. Record it in `openspec/config.yaml` `context`, including when that key already holds other notes |
| Archive instructions omit verification evidence | Confirm `operations.archive` and the `review-verification` lifecycle action from `packages/nx-clean-architecture/schema/tests/openspec/examples/config.yaml` |
| An Angular app is planned before a design system | Create or reuse `packages/frontend/design-system` and `packages/frontend/ui` first. Consult `art-director` |
| Angular UI is planned below Angular 22 | Pause and upgrade to Angular 22. Consult `frontend-engineer` |
| A new form uses Reactive or template-driven Forms | Use Signal Forms from `@angular/forms/signals`. Consult `frontend-engineer` |
| NestJS service work is planned below NestJS 12 | Pause and upgrade to NestJS 12. Consult `backend-engineer` |
| A service uses MikroORM below 7 | Pause and upgrade to MikroORM 7. Consult `backend-engineer` |
| A controller injects a repository or `EntityManager` | Invoke one use case from the controller. Consult `backend-engineer` |
| A required UI skill is missing | Install `design-system` from `https://github.com/nextlevelbuilder/ui-ux-pro-max-skill` or `frontend-design` from `https://github.com/anthropics/skills` and pause until it is present |
| A required engineer skill is missing | Copy `packages/nx-clean-architecture/skills/<name>/` from this repository to `.agents/skills/<name>/`, or rerun `packages/nx-clean-architecture/installer/install.sh` |
| Workspace project scaffolding uses `@nx/angular:application` or `@nx/nest:application` | Run `@nx-clean-architecture/plugin:<generator>`. Consult `workspace-engineer` |
| Angular feature scaffolding copies skill cards by hand | Run `@nx-clean-architecture/plugin:angular-<artifact>`. Consult `frontend-engineer` |
| Nest feature scaffolding copies skill cards by hand | Run `@nx-clean-architecture/plugin:nest-<artifact>`. Consult `backend-engineer` |
| `@nx-clean-architecture/plugin` is unavailable | Check that the release tarball dependency is present in `package.json`, then reinstall dependencies. Consult `workspace-engineer` |
| A change invents a docs site outside `docs/` | Create or reuse the Zensical project at `docs/`. Consult `workspace-engineer` |
| The docs sidebar shows `none` or nav links use titles | Write `nav = [...]` under `[project]` in `docs/zensical.toml`. Do not use `[project.nav]`. After `pnpm nx build docs`, confirm sidebar labels and that each link resolves. Consult `workspace-engineer` |
| Angular `typecheck` fails after `nx sync` | Override app typecheck to `tsc --noEmit` without non-composite lib `references`. Read `references/conventions/typescript.md` |
| SPA reload of `/dashboard` returns API JSON | Add HTML `bypass` on the proxy. Consult `frontend-engineer` |
| Storybook shows duplicate or empty stories | Point Storybook `outDir` outside `src`; do not use `noEmit: true`. Consult `art-director` |
| Playwright `.mts` fails loading `@nx/playwright` | Use a plain Playwright config and start API + PostgreSQL + proxied web. Consult `frontend-engineer` |
| Testcontainers still hit `localhost:5432` | Use MikroORM `forRootAsync` so DB env is read at runtime. Consult `backend-engineer` |
| A required check has no target | Record `BLOCKED`. Do not treat the missing target as passed |
| Specs are `skipped` | Confirm `skip_specs: true` and the absence of delta files |
| Specs, design or apply stay `blocked` | Write `scope-approval.md` after proposal and impact, and `implementation-approval.md` after tasks. Withhold those files until a human explicitly approves |
| Apply starts with an empty approval file | Run `node <schema-path>/bin/check-change.mjs --change <id>` and repair Decision, Approved by, summary and Date |
| Approval asks for a human name | After explicit chat approval, write `Approved by` with `gh api user --jq .login`. Ask for the name only if `gh` cannot return a login |
| Archive wrapper refuses the change | Fill both approval files and record PASSED or justified NOT_APPLICABLE in verification.md |
| Archive wrapper asks to confirm spec updates | In a non-TTY, rerun `node <schema-path>/bin/archive-change.mjs --change <id> --yes`. Do not use native `openspec archive --yes` as the close path |
| `check-tasks.mjs` rejects the plan | Give every task `Skill`, `Depends on`, `Writes`, `Exclusive` and `Verify`. `Skill` is one of the four engineer names. Keep same-wave independent tasks on disjoint writes. Read `references/parallelization.md` |
| Apply leaves several tasks in one commit | After each task's `Verify` passes, commit that task before the next one. Read `references/conventions/git.md` |
| A commit is missing Conventional Commits or an Nx project scope | Use `<type>(<nx-project>):` from `references/conventions/git.md`. Several projects in one task use comma-separated names |
