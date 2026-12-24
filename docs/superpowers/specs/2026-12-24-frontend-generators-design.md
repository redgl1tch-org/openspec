# Frontend feature generators

Date: 2026-12-24
Status: approved
Schema: `nx-clean-architecture` revision `24` → `25`

## Goal

Let an agent create each Angular feature artifact with one command instead of copying skill-card snippets and wiring routes, providers and facades by hand. Extend the existing local Nx plugin with one generator per frontend artifact type named by `frontend-engineer`. Each generator writes canonical boilerplate, then updates composition files that already exist.

This change covers Angular application feature code only. Workspace project generators from revision 24 stay as they are. Backend feature generators, UI primitives, Storybook and Zensical app pages stay out of scope.

Do not turn this repository into an Nx workspace. Do not keep a consumer workspace here after tests finish.

## Why

Revision 24 made project scaffolding a single command. `frontend-engineer` still tells the agent to place modules, pages, domain, use cases, HTTP adapters and facades from artifact cards. Agents skip layers, leave use cases unregistered, put pages inside modules, or call generated clients from a facade.

Nx generators are TypeScript functions over a virtual tree. The same plugin can emit the card shape and finish the wiring that already exists. See [Generate Code](https://nx.dev/docs/features/generate-code).

## Decisions

| Topic | Decision |
| --- | --- |
| Success | One custom generator command leaves the artifact in the card shape and wired into composition that already exists. Business rules stay with the agent after a red test. |
| Approach | Same local plugin `@nx-clean-architecture/plugin`. Add frontend generators beside the workspace generators. |
| Scope | Module, page, model, repository contract, module errors, command, query, mapper, HTTP repository, facade, module UI component. |
| Distribution | Source stays in `plugins/nx-clean-architecture/`. `install.sh` already copies it to `tools/nx-clean-architecture/`. |
| Invoke | `pnpm nx g @nx-clean-architecture/plugin:<generator> --no-interactive` |
| Owner | `frontend-engineer` creates these artifacts. `workspace-engineer` still creates projects. `art-director` still owns design-system, primitives and Storybook. |
| Official Nx generators | Forbidden for these artifact types. If the plugin is missing, pause and reinstall the schema. Do not call `@nx/angular:component`. |
| Existing artifact | Generator fails. The agent reuses the artifact. |
| Composition | If the new artifact is created and composition files already exist, update them. Do not create missing layers in a chain. |
| Completeness | Canonical boilerplate matching the cards: paths, names, `Result`, `exec`, Signals facade, `OnPush`, `i18n`. Placeholders stay unimplemented until GREEN. New or touched forms still use Signal Forms; the page generator does not invent a form. |
| Tests | Generators write implementation only. TDD stays in apply. A generator is not a substitute for a red test. |
| Localize | `angular-application` wires `@angular/localize` on new apps. Page and UI templates mark `i18n`. Apps created before revision 25 keep the architecture-card wiring. |
| Result | Import an existing Result package. Prefer `packages/shared/arch` when that project exists and exports `Result`. Otherwise use the unique `packages/shared/*` package that exports `Result`. If none exists, or more than one non-preferred package exports `Result`, fail. Do not create `packages/shared/result`. |
| Client | `angular-http-repository` requires `--client=<service>` and an existing `packages/frontend/api-clients/<service>/`. Never edit `src/generated`. |
| UI gate | `angular-page` and `angular-ui-component` fail unless `packages/frontend/design-system` and `packages/frontend/ui` exist. They do not check the nine primitives. |
| Version gates | Skills still inspect Angular 22. Generators assume Nx 24 and current majors. |
| Revision | Bump `schema.yaml` `version` to `25`. Update `CHANGELOG.md` and the guidance test that asserts the version. |
| Commit | Commit the design spec as part of brainstorming. Do not commit implementation unless the user asks. |

## Layout

This repository adds generators under the existing plugin:

```text
plugins/nx-clean-architecture/src/generators/
├── angular-application/          # existing; add localize wiring
├── angular-module/
├── angular-page/
├── angular-model/
├── angular-repository/
├── angular-errors/
├── angular-command/
├── angular-query/
├── angular-mapper/
├── angular-http-repository/
├── angular-facade/
└── angular-ui-component/
```

Consumer workspace after install still uses `tools/nx-clean-architecture/`. Reinstalling the schema replaces that copy.

## Install

No new install path. The copied plugin gains the frontend generators. If `tools/nx-clean-architecture/package.json` is missing at apply time, `frontend-engineer` reports that path and pauses.

## Generators

Every generator requires `--no-interactive`. Missing required options fail schema validation. `--app` is required on every frontend generator and names the Angular application under `apps/<app>/`. The first positional argument is the artifact `name`, except `angular-errors` and `angular-facade`, whose identity is `--module`.

If `apps/<app>/project.json` is missing, fail and ask for `angular-application`. If `apps/<app>/src/app/modules/<module>/provide-<module>.ts` is missing, every module-artifact generator fails and asks for `angular-module`.

Placeholder bodies throw `Error('<symbol> is not implemented')` so a red test stays red until GREEN. Generators do not write `.spec.ts` files.

| Generator | Required options | Creates | Also does |
| --- | --- | --- | --- |
| `angular-module` | `name`, `app` | `apps/<app>/src/app/modules/<name>/index.ts` and `provide-<name>.ts` | Empty `makeEnvironmentProviders([])`. `index.ts` exports `provide<Name>`. No layer folders. |
| `angular-page` | `name`, `app` | `apps/<app>/src/app/pages/<name>/<name>.page.ts`, `.html`, `.scss` | Standalone, `OnPush`, `i18n` heading. Adds a kebab-case route with `loadComponent` to `app.routes.ts`. Optional `--module`: require `provide-<module>.ts` and `<module>.facade.ts`, inject the facade, register `provide<Module>()` on that route only. Fail if the page directory or route path already exists. Fail if design-system or `ui` is missing. |
| `angular-model` | `name`, `module`, `app` | `modules/<module>/domain/<name>.model.ts` | Immutable interface with `readonly id: string`. |
| `angular-repository` | `name`, `module`, `app` | `modules/<module>/domain/<name>.repository.ts` | Abstract class with `findById(id: string): Promise<Result<<Model>, <Module>Error>>`. Requires the matching model, `<module>.errors.ts` and a Result package. |
| `angular-errors` | `module`, `app` | `modules/<module>/domain/<module>.errors.ts` | `export type <Module>Error = { readonly code: 'unexpected' }`. |
| `angular-command` | `name`, `module`, `app`, `repository` | `modules/<module>/application/<name>/<name>.cmd.ts` | `<Name>Input`, `<Name>Output`, constructor-injected repository, `exec` returning `Promise<Result<…>>`. Requires repository, errors and Result. Updates `provide-<module>.ts` and the facade when it exists. Does not export the command from `index.ts`. |
| `angular-query` | `name`, `module`, `app`, `repository` | `modules/<module>/application/<name>/<name>.qry.ts` | Same contract as a command. Same wiring. |
| `angular-mapper` | `name`, `module`, `app` | `modules/<module>/infrastructure/http/<name>.mapper.ts` | `toDomain` and `toDto` placeholders. Requires the matching model. |
| `angular-http-repository` | `name`, `module`, `app`, `client` | `modules/<module>/infrastructure/http/<name>.http-repository.ts` | Class extends `<Name>Repository`, `inject()`s the generated client token from `--client`. Implements each abstract method by throwing until GREEN. Requires model, abstract repository, errors, mapper and the client package. Updates `provide-<module>.ts` to bind the contract to the HTTP class. |
| `angular-facade` | `module`, `app` | `modules/<module>/infrastructure/state/<module>.facade.ts` | `@Injectable()`, private writable signals, `asReadonly()`, `status` of `idle \| loading \| success \| empty \| error`. Injects commands and queries that already exist. Registers the facade in `provide-<module>.ts`. |
| `angular-ui-component` | `name`, `module`, `app` | `modules/<module>/infrastructure/ui/<name>/` `.ts`, `.html`, `.scss` | Standalone, `OnPush`, `input()` / `output()`, `i18n`. No facade, use case or HTTP. Fail if design-system or `ui` is missing. |

`angular-application` additionally:

1. Adds `@angular/localize` to the workspace root `package.json` when it is missing and returns the install task.
2. Registers `@angular/localize/init` in the application build polyfills.
3. Adds a Vitest `setupFiles` entry that imports `@angular/localize/init`.

Page and UI generators do not add localize to an existing app.

`--client` is the service name used by the `api-client` generator. The client project name is `<service>-api-client`. Generated client method names stay unused until the agent maps OpenAPI in GREEN.

`provide-<module>.ts` is not a separate generator. It is created with the module and updated when an HTTP repository, command, query or facade appears.

## Wiring

Update a composition file only when that file already exists and the artifact being generated is new.

| New artifact | Update when present |
| --- | --- |
| command or query | `provide-<module>.ts` with `useFactory` and `deps: [<Entity>Repository]`; facade injects the use case and adds a placeholder action; `index.ts` does not export the use case |
| HTTP repository | `provide-<module>.ts` with `{ provide: <Entity>Repository, useClass: <Entity>HttpRepository }` |
| facade | `provide-<module>.ts` providers include the facade; `index.ts` exports the facade |
| model or errors | `index.ts` exports the type when the module already has `index.ts` |
| mapper, UI component | no app composition |
| page | `app.routes.ts`; with `--module`, that route's `providers` |

`index.ts` exports `provide<Module>`, the facade when it exists, and domain models and errors. It does not export use cases or HTTP adapters.

Register `provide-<module>.ts` once per injector tree. A page route may provide the module. Do not also add the same provider to `app.config.ts` in these generators.

A command or query generated before the facade still registers in `provide-<module>.ts`. Creating the facade later injects the use cases that already exist.

## Skill and schema routing

```text
planning → frontend-engineer selects the generator
apply    → red test stays mandatory; run the custom generator when the artifact files are needed; GREEN completes placeholders
workspace projects → workspace-engineer generators from revision 24
```

| File | Change |
| --- | --- |
| `skills/frontend-engineer/SKILL.md` | Hard rule: create these artifacts only with the custom generators. Pause if the plugin is missing. Pause if official Angular component generators are requested for these types. |
| `skills/frontend-engineer/references/architecture.md` | New apps from `angular-application` already have localize. Old apps keep the manual localize wiring. Point module and page creation at the generators. |
| `skills/frontend-engineer/references/domain.md` | Keep rules, dependencies and anti-examples. Point model, repository and errors at their generators. |
| `skills/frontend-engineer/references/application.md` | Keep rules and anti-examples. Point commands and queries at their generators. |
| `skills/frontend-engineer/references/infrastructure.md` | Keep rules and anti-examples. Point mapper and HTTP repository at their generators. |
| `skills/frontend-engineer/references/state.md` | Keep rules and anti-examples. Point facade and provider updates at `angular-facade` and the wiring table. |
| `skills/frontend-engineer/references/ui.md` | Keep rules and anti-examples. Point pages and module UI at their generators. Signal Forms stay required on new and touched forms. |
| `skills/workspace-engineer/references/monorepo.md` | Keep project generators. Note that `angular-application` now wires localize. |
| `openspec/schemas/nx-clean-architecture/schema.yaml` | Apply: Angular feature artifacts use the custom generator. Bump version to `25`. |
| `openspec/schemas/nx-clean-architecture/references/change-types/bootstrap.md` | After the Angular project exists, `frontend-engineer` runs the feature generators. |
| `openspec/schemas/nx-clean-architecture/references/change-types/feature.md` | Same generator routing for feature work. |
| `tests/guidance.test.mjs` | Assert schema version `25` and the frontend generator commands in the skill. |

Cards keep canonical snippets as the shape the generator emits, not as a copy-paste recipe. `art-director` and `backend-engineer` gain no generators in this revision.

## Errors

| Case | Behavior |
| --- | --- |
| Plugin missing | Agent pauses and asks to reinstall the schema. |
| App missing | Generator throws. No files change. |
| Module missing | Module-artifact generator throws. |
| Artifact already exists | Generator throws. No files change. |
| Page route already exists | Generator throws. |
| Required option missing | Generator schema validation fails. |
| Result package missing or ambiguous | Generator throws. Ask `workspace-engineer` to reuse or create the shared library. |
| `--client` missing or client package missing | HTTP repository generator throws. Ask for `api-client`. |
| design-system or `ui` missing | Page and UI component generators throw. |
| `--module` on a page without facade | Page generator throws. |
| Command or query without repository or errors | Generator throws. |
| HTTP repository without mapper | Generator throws. |
| Existing app without localize | Page generator still writes `i18n`. Localize wiring stays a skill task. |
| Generator throws | Nx does not flush the `Tree`. |
| Official Angular component generator used for these types | Skill violation. Do not do it. |

Generators do not pause for the Angular 22 gate. Skills do that before apply.

There is no repair generator for modules or pages written before revision 25.

## Testing

This repository is not an Nx workspace. Tests must not leave a consumer workspace in the tree.

1. **Guidance and install** stay on `node --test`. Assert frontend generator commands, schema version `25`, and that install still copies the plugin.
2. **Generator unit tests** run each factory against an Nx `Tree`. Cover existing-artifact failure, missing app or module, Result and client gates, design-system/`ui` gates, localize wiring on `angular-application`, paths, `OnPush`, `i18n`, and composition updates for providers, facade, `index.ts` and routes.
3. **Smoke** creates a temporary workspace with `create-nx-workspace@24.1.1`, installs the schema, runs the workspace generators needed for an Angular app plus design-system, `ui` and `shared-library`. The `shared-library` generator does not emit `Result`, so smoke writes a minimal `Result` export into that library before the frontend catalog. Then smoke runs the frontend catalog in dependency order. Assert key files: `provide-<module>.ts`, a page route, a command `exec`, a facade `asReadonly`, localize polyfill. Delete the workspace afterwards.

Default `node --test` runs guidance, install, generator unit tests and smoke. Smoke uses a long timeout. Set `OPENSPEC_SKIP_GENERATOR_SMOKE=1` to skip it. CI does not set that variable. Do not re-run AC-001 through AC-010.

Feature TDD stays in `frontend-engineer`. Apply writes the red test before or independently of the generator; the generator never turns that test green.

## Out of scope

- Backend feature generators for controllers, persistence, Nest modules or events.
- UI primitive generators and Storybook work.
- Zensical app pages under `docs/content/apps/`.
- Publishing the plugin to npm.
- A repair generator for Angular apps or modules created before revision 25.
- Changing approval gates, the eight-artifact graph, checker or archive wrapper.
- Editing generated API client sources.
- Creating `packages/shared/arch`, `api-client`, design-system or `ui` from a frontend generator.

## Files

Create:

- `plugins/nx-clean-architecture/src/generators/angular-module/**`
- `plugins/nx-clean-architecture/src/generators/angular-page/**`
- `plugins/nx-clean-architecture/src/generators/angular-model/**`
- `plugins/nx-clean-architecture/src/generators/angular-repository/**`
- `plugins/nx-clean-architecture/src/generators/angular-errors/**`
- `plugins/nx-clean-architecture/src/generators/angular-command/**`
- `plugins/nx-clean-architecture/src/generators/angular-query/**`
- `plugins/nx-clean-architecture/src/generators/angular-mapper/**`
- `plugins/nx-clean-architecture/src/generators/angular-http-repository/**`
- `plugins/nx-clean-architecture/src/generators/angular-facade/**`
- `plugins/nx-clean-architecture/src/generators/angular-ui-component/**`
- shared frontend helpers under `plugins/nx-clean-architecture/src/lib/`
- generator unit tests
- smoke coverage for the frontend catalog

Modify:

- `plugins/nx-clean-architecture/generators.json`
- `plugins/nx-clean-architecture/src/generators/angular-application/**`
- `plugins/nx-clean-architecture/src/lib/angular-application.ts`
- `tests/generators.test.ts`
- `tests/generators.smoke.test.ts`
- `tests/guidance.test.mjs`
- `skills/frontend-engineer/SKILL.md`
- `skills/frontend-engineer/references/architecture.md`
- `skills/frontend-engineer/references/domain.md`
- `skills/frontend-engineer/references/application.md`
- `skills/frontend-engineer/references/infrastructure.md`
- `skills/frontend-engineer/references/state.md`
- `skills/frontend-engineer/references/ui.md`
- `skills/workspace-engineer/references/monorepo.md`
- `openspec/schemas/nx-clean-architecture/schema.yaml`
- `openspec/schemas/nx-clean-architecture/references/change-types/bootstrap.md`
- `openspec/schemas/nx-clean-architecture/references/change-types/feature.md`
- `CHANGELOG.md`

`schemas/nx-clean-architecture` stays a symlink to `openspec/schemas/nx-clean-architecture/`.
