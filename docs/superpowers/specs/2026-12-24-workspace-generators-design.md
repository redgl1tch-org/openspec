# Workspace project generators

Date: 2026-12-24
Status: approved
Schema: `nx-clean-architecture` revision `23` → `24`

## Goal

Let an agent create each workspace project with one command instead of following Nx recipes and a post-generate checklist. Add a local Nx plugin with one generator per workspace project type. Each generator wraps the official Nx generator when one exists, then applies the current tooling repairs on the same tree.

This change covers workspace projects only. Feature generators for commands, queries, controllers, pages, facades and UI primitives stay out of scope.

Do not turn this repository into an Nx workspace. Do not keep a consumer workspace here after tests finish.

## Why

`skills/workspace-engineer/references/monorepo.md` lists official `pnpm nx g` recipes, then a seven-step checklist. Agents skip repairs: Angular `typecheck` still uses project references, proxies swallow HTML navigations, Playwright loads the Nx `.mts` preset, Storybook emits beside sources, MikroORM reads env at import time, and Swagger stays unmounted. Bootstrap still says generators alone are not done.

Nx generators are TypeScript functions over a virtual tree. A local plugin can run the official generator and finish the tooling in one invocation. See [Generate Code](https://nx.dev/docs/features/generate-code).

## Decisions

| Topic | Decision |
| --- | --- |
| Success | One custom generator command leaves the project usable for tooling. Feature code stays in skill cards. |
| Approach | Local Nx plugin. Each generator calls the official factory on the `Tree`, then applies repairs. |
| Scope | Workspace projects: Angular app, Nest service, design-system, UI library, shared library, API client, `docs/`. |
| Distribution | Source lives in `plugins/nx-clean-architecture/`. `install.sh` copies it to `tools/nx-clean-architecture/` in the consumer. |
| Git | The consumer commits the plugin. Reinstalling the schema replaces `tools/nx-clean-architecture/`. The plugin is not gitignored. |
| Invoke | `pnpm nx g @nx-clean-architecture/plugin:<generator> --no-interactive` |
| Official Nx generators | Forbidden for these project types once the plugin is the required path. If the plugin is missing, pause and reinstall the schema. |
| Existing project | Generator fails. The agent reuses the project. |
| Old incomplete projects | No repair generator. Fix tooling by hand with the current skill rules. |
| Cross-skill repairs | The generator applies typecheck, proxy, Playwright harness, Storybook emit, MikroORM wiring, OpenAPI targets, Swagger mount, client package wiring and docs project files. Other skills keep feature-code rules. |
| Feature layout | Generators do not create `modules/`, pages, commands, controllers, tokens or the nine UI primitives. |
| Version gates | Skills still inspect Angular 22, NestJS 12 and MikroORM 7. Generators assume Nx 24 and current majors. |
| Revision | Bump `schema.yaml` `version` to `24`. Update `CHANGELOG.md` and the guidance test that asserts the version. |
| Commit | Commit the design spec as part of brainstorming. Do not commit implementation unless the user asks. |

## Layout

This repository:

```text
plugins/nx-clean-architecture/
├── package.json
├── generators.json
├── tsconfig.json
└── src/generators/
    ├── angular-application/
    ├── nest-service/
    ├── design-system/
    ├── ui-library/
    ├── shared-library/
    ├── api-client/
    └── docs/
```

Consumer workspace after install:

```text
tools/nx-clean-architecture/   # committed copy of the plugin
```

`package.json` `name` is `@nx-clean-architecture/plugin`. `generators.json` maps each generator name to its factory and `schema.json`.

## Install

`install.sh` already copies the schema and the four engineer skills. For `nx-clean-architecture` it also:

1. Copies `plugins/nx-clean-architecture/` to `tools/nx-clean-architecture/`, replacing a previous copy.
2. Adds `tools/*` to `pnpm-workspace.yaml` when that glob is missing.
3. Ensures the plugin package is a workspace dependency.
4. Installs `@nx/devkit` when the workspace does not already provide it.
5. Leaves the plugin visible to Git.

If `tools/nx-clean-architecture/package.json` is missing at apply time, `workspace-engineer` reports that path and pauses.

## Generators

Every generator requires `--no-interactive`. Missing required options fail schema validation. Example project names from docs are never defaults.

| Generator | Required options | Creates | Tooling the generator finishes |
| --- | --- | --- | --- |
| `angular-application` | `name`, `scope` | `apps/<name>/` with tags `platform:frontend,type:app,scope:<scope>` | Official `@nx/angular:application` with routing, CSS, zoneless default, Vitest, Playwright, ESLint, strict, port `4300` unless `--port` is set. Override `typecheck` to `tsc -p tsconfig.typecheck.json --noEmit`. Write `proxy.conf.mjs` and `proxy.e2e.conf.mjs` that bypass `Accept: text/html`. Repair Playwright to a plain config whose `webServer` starts API, PostgreSQL and serve with the e2e proxy, `workers: 1`. |
| `nest-service` | `name`, `scope` | `microservices/<name>/` with tags `platform:backend,type:microservice,scope:<scope>` | Official `@nx/nest:application` with Vitest, ESLint, strict, no e2e runner. Add MikroORM 7 packages and wiring under `src/core/persistence/` with `forRootAsync` and runtime env. Add compiled OpenAPI generation. Mount Swagger UI at `/docs` and JSON at `/docs-json` outside production. |
| `design-system` | none | `packages/frontend/design-system/` with tags `platform:frontend,type:library,scope:shared` | Official `@nx/js:library` shell, README and public `src/index.ts`. Do not invent tokens. |
| `ui-library` | none | `packages/frontend/ui/` with tags `platform:frontend,type:library,scope:shared` | Official Angular library plus Storybook. Keep `--tsConfiguration=true`. Point Storybook `tsconfig` `outDir` outside `src`. Declare the `tslib` peer. Add `@angular/router` as a peer only when a later primitive imports `RouterLink`. Remove the default Nx stub component. Do not create the nine catalog primitives. |
| `shared-library` | `name` | `packages/shared/<name>/` with tags `platform:shared,type:library,scope:shared` | Official JS/TS library with `package.json`, inherited tsconfig, `src/index.ts`, colocated test and README. Do not create `packages/shared/result`. Do not add a `Result` implementation. |
| `api-client` | `name` of the service | `packages/frontend/api-clients/<name>/` with tags `platform:frontend,type:library,scope:shared` | Create the client library, `ng-openapi` config in `.mjs`, and a generate target that depends on the service OpenAPI target. Ignore `src/generated/**` in ESLint. Do not run `ng-openapi` when the OpenAPI document is missing. Never edit generated sources. |
| `docs` | none | Zensical project at `docs/` with tags `platform:docs,type:docs,scope:shared` | Write `project.json`, `package.json`, `pyproject.toml`, `zensical.toml` with `docs_dir = "content"` and `nav` as a list, `content/index.md` and `content/workspace/`. Gitignore `site/` and `.venv/`. If `uv` is missing, fail. If `uv` is present, run `uv lock` after the tree is flushed. Do not create `packages/docs`. |

`angular-application --backendProject=<service>` is optional. Without it, proxies target `http://localhost:3000`. With it, proxies target that service's serve port when the project exists; if the service is missing, fail.

`design-system` and `ui-library` take no `name`. Their paths are fixed.

Planning still requires `art-director` order: design-system, then UI library, then Angular UI. `angular-application` does not enforce that order.

## Skill and schema routing

`workspace-engineer` is the only skill that creates these projects.

```text
planning → workspace-engineer selects the generator
apply    → pnpm nx g @nx-clean-architecture/plugin:<generator> --no-interactive
then     → frontend-engineer, backend-engineer or art-director write feature code
```

| File | Change |
| --- | --- |
| `skills/workspace-engineer/SKILL.md` | Replace the official-generator hard rule with custom generators. Pause if the plugin is missing. |
| `skills/workspace-engineer/references/monorepo.md` | Keep layout, inspection, tags and toolchain. Replace official recipes and the seven-step checklist with the generator catalog. |
| `skills/workspace-engineer/references/packages.md` | Point generated-client creation at `api-client`. Keep reuse and extraction rules. |
| `skills/workspace-engineer/references/documentation/docs.md` | Point `docs/` creation at the `docs` generator. Keep page-writing rules. |
| `openspec/schemas/nx-clean-architecture/references/change-types/bootstrap.md` | Consult `workspace-engineer` and run the custom generator. Stop saying official generators are unfinished. |
| `openspec/schemas/nx-clean-architecture/schema.yaml` | Apply: scaffolding runs the custom generator. Bump version to `24`. |
| `skills/frontend-engineer/`, `skills/backend-engineer/`, `skills/art-director/` | Keep feature and verification rules. Stop treating new-project scaffold repair as a manual checklist. Existing incomplete projects still follow those repair rules. |

`tests/guidance.test.mjs` currently asserts `pnpm nx g @nx/angular:application` in `monorepo.md`. Change that assertion to the custom Angular generator command.

## Errors

| Case | Behavior |
| --- | --- |
| Plugin missing | Agent pauses and asks to reinstall the schema. |
| Project already exists | Generator throws. No files change. |
| Required option missing | Generator schema validation fails. |
| `angular-application` port omitted | Use `4300`. |
| `api-client` OpenAPI missing | Create package and targets. Skip generation. |
| `docs` without `uv` | Fail before writing a half project. |
| Generator throws | Nx does not flush the `Tree`. |
| Official generator invoked for these types | Skill violation. Do not do it. |

Generators do not pause for Angular, NestJS or MikroORM versions. Skills do that before apply.

## Testing

This repository is not an Nx workspace. Tests must not leave a consumer workspace in the tree.

1. **Guidance and install** stay on `node --test`. Assert custom generator commands, schema version `24`, and that install copies a committed plugin to `tools/nx-clean-architecture/`.
2. **Generator unit tests** run each factory against an Nx `Tree`. Cover existing-project failure, paths, tags and the tooling repairs listed above.
3. **Smoke** creates a temporary workspace with `create-nx-workspace@24.1.1`, installs the schema, runs each generator and asserts key files: typecheck override, `proxy.conf.mjs`, `forRootAsync`, Storybook `outDir`, `docs/zensical.toml`. Delete the workspace afterwards.

Default `node --test` runs guidance, install, generator unit tests and smoke. Smoke uses a long timeout. Set `OPENSPEC_SKIP_GENERATOR_SMOKE=1` to skip it. CI does not set that variable. Do not re-run AC-001 through AC-010.

Feature TDD stays in `frontend-engineer` and `backend-engineer`. A generator is not a substitute for a red test on a command or page.

## Out of scope

- Feature generators for commands, queries, controllers, pages, facades, repositories or UI primitives.
- Publishing the plugin to npm.
- A repair generator for projects created before revision 24.
- Changing approval gates, the eight-artifact graph, checker or archive wrapper.
- Editing generated API client sources.

## Files

Create:

- `plugins/nx-clean-architecture/**`
- generator unit tests
- smoke test

Modify:

- `install.sh`
- `tests/install.test.mjs`
- `tests/guidance.test.mjs`
- `skills/workspace-engineer/SKILL.md`
- `skills/workspace-engineer/references/monorepo.md`
- `skills/workspace-engineer/references/packages.md`
- `skills/workspace-engineer/references/documentation/docs.md`
- `openspec/schemas/nx-clean-architecture/schema.yaml`
- `openspec/schemas/nx-clean-architecture/README.md`
- `openspec/schemas/nx-clean-architecture/references/change-types/bootstrap.md`
- `CHANGELOG.md`
- frontend, backend and art-director sentences that currently send new-project scaffold repair to a manual checklist

`schemas/nx-clean-architecture` stays a symlink to `openspec/schemas/nx-clean-architecture/`.
