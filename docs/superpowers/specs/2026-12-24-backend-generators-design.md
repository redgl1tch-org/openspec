# Backend feature generators

Date: 2026-12-24
Status: approved
Schema: `nx-clean-architecture` revision `25` → `26`

## Goal

Let an agent create each NestJS feature artifact with one command instead of copying skill-card snippets and wiring modules, controllers and repositories by hand. Extend the existing local Nx plugin with one generator per backend artifact type named by `backend-engineer`. Each generator writes canonical boilerplate, then updates composition files that already exist.

This change covers NestJS service feature code only. Workspace project generators from revision 24 and Angular feature generators from revision 25 stay as they are. Zensical service pages, migrations, Testcontainers harnesses and Redis setup stay out of scope.

Do not turn this repository into an Nx workspace. Do not keep a consumer workspace here after tests finish.

## Why

Revision 25 made Angular feature scaffolding a single command. `backend-engineer` still tells the agent to place entities, repositories, use cases, controllers, MikroORM adapters, Nest modules and events from artifact cards. Agents put MikroORM decorators on domain entities, let controllers inject repositories, leave use cases unregistered, or skip `@ApiTags`.

Nx generators are TypeScript functions over a virtual tree. The same plugin can emit the card shape and finish the wiring that already exists. See [Generate Code](https://nx.dev/docs/features/generate-code).

## Decisions

| Topic | Decision |
| --- | --- |
| Success | One custom generator command leaves the artifact in the card shape and wired into composition that already exists. Business rules stay with the agent after a red test. |
| Approach | Same local plugin `@nx-clean-architecture/plugin`. Add `nest-*` generators beside the workspace and Angular generators. |
| Scope | Nest module, entity, value object, module errors plus HTTP failure mapper, domain repository, command, query, controller plus DTO, ORM entity, persistence mapper, MikroORM repository, event payload, event publisher, event consumer. |
| Distribution | Source stays in `plugins/nx-clean-architecture/`. `install.sh` already copies it to `tools/nx-clean-architecture/`. |
| Invoke | `pnpm nx g @nx-clean-architecture/plugin:<generator> --no-interactive` |
| Owner | `backend-engineer` creates these artifacts. `workspace-engineer` still creates the Nest project with `nest-service`. |
| Official Nx generators | Forbidden for these artifact types. If the plugin is missing, pause and reinstall the schema. Do not call `@nestjs/schematics` or `@nx/nest:resource`. |
| Existing artifact | Generator fails. The agent reuses the artifact. |
| Composition | If the new artifact is created and composition files already exist, update them. Do not create missing layers in a chain. |
| Completeness | Canonical boilerplate matching the cards: paths, names, rich entity `create`, `Result`, `exec`, `@ApiTags`, MikroORM 7 `legacy` decorators, `toDomain` / `toPersistence`. Placeholders stay unimplemented until GREEN. |
| Tests | Generators write implementation only. TDD stays in apply. A generator is not a substitute for a red test. |
| Result | Import an existing Result package. Prefer `packages/shared/arch` when that project exists and exports `Result`. Otherwise use the unique `packages/shared/*` package that exports `Result`. If none exists, or more than one non-preferred package exports `Result`, fail. Do not create `packages/shared/result`. Reuse the revision 25 helper. |
| Events | Event generators write files only. They do not inspect or add Redis. Broker choice stays on `events.md` during apply. |
| HTTP failure | `nest-errors` also writes `infrastructure/http/<module>.failure.ts`. `nest-controller` fails unless that file exists. |
| Version gates | Skills still inspect NestJS 12 and MikroORM 7. Generators assume Nx 24 and current majors. |
| Revision | Bump `schema.yaml` `version` to `26`. Update `CHANGELOG.md` and the guidance test that asserts the version. |
| Commit | Commit the design spec as part of brainstorming. Do not commit implementation unless the user asks. |

## Layout

This repository adds generators under the existing plugin:

```text
plugins/nx-clean-architecture/src/generators/
├── nest-service/                 # existing; project only
├── nest-module/
├── nest-entity/
├── nest-value-object/
├── nest-errors/
├── nest-repository/
├── nest-command/
├── nest-query/
├── nest-controller/
├── nest-orm-entity/
├── nest-mapper/
├── nest-mikro-orm-repository/
├── nest-event/
├── nest-event-publisher/
└── nest-event-consumer/
```

Consumer workspace after install still uses `tools/nx-clean-architecture/`. Reinstalling the schema replaces that copy.

Feature files follow the layout in `skills/backend-engineer/references/microservices.md`:

```text
microservices/<service>/src/
├── app.module.ts                 # or src/app/app.module.ts
├── core/events/<event>.event.ts  # nest-event, service-scoped
└── modules/<module>/
    ├── index.ts
    ├── <module>.module.ts
    ├── domain/
    ├── application/
    └── infrastructure/
        ├── http/
        ├── persistence/
        └── events/               # publisher and consumer
```

## Install

No new install path. The copied plugin gains the backend generators. If `tools/nx-clean-architecture/package.json` is missing at apply time, `backend-engineer` reports that path and pauses.

## Generators

Every generator requires `--no-interactive` and `--service=<service>`. Missing required options fail schema validation. `--service` names the Nest project under `microservices/<service>/`. The first positional argument is the artifact `name`, except `nest-errors`, whose identity is `--module`.

If `microservices/<service>/project.json` is missing, fail and ask for `nest-service`. If `microservices/<service>/src/modules/<module>/<module>.module.ts` is missing, every module-artifact generator fails and asks for `nest-module`. `nest-event` requires the service and does not require a module.

Placeholder bodies throw `Error('<symbol> is not implemented')` so a red test stays red until GREEN. Generators do not write `.spec.ts` files.

| Generator | Required options | Creates | Also does |
| --- | --- | --- | --- |
| `nest-module` | `name`, `service` | `modules/<name>/index.ts` and `<name>.module.ts` | Empty `@Module({ imports: [], controllers: [], providers: [] })`. `index.ts` exports `<Name>Module`. Registers the module on `app.module.ts` when that file exists. Fail if the module already exists. |
| `nest-entity` | `name`, `module`, `service` | `modules/<module>/domain/<name>.ts` | Class with private constructor and `static create` that throws until GREEN. |
| `nest-value-object` | `name`, `module`, `service` | `modules/<module>/domain/<name>.vo.ts` | Class with `static create` that throws until GREEN. |
| `nest-errors` | `module`, `service` | `domain/<module>.errors.ts` and `infrastructure/http/<module>.failure.ts` | `export type <Module>Error = { readonly code: 'unexpected' }`. `map<Module>Failure` throws until GREEN. Fail if either file already exists. |
| `nest-repository` | `name`, `module`, `service` | `domain/<name>.repository.ts` | Abstract class with `findById` and `save` returning `Promise<Result<<Entity>, <Module>Error>>`. Requires `domain/<name>.ts`, `<module>.errors.ts` and a Result package. |
| `nest-command` | `name`, `module`, `service`, `repository` | `application/<name>/<name>.cmd.ts` | `<Name>Input`, `<Name>Output`, constructor-injected repository, `exec` returning `Promise<Result<…>>`. Requires the repository, errors and Result. Does not require the entity. Updates `<module>.module.ts` when it exists. |
| `nest-query` | `name`, `module`, `service`, `repository` | `application/<name>/<name>.qry.ts` | Same contract as a command. Same wiring. |
| `nest-controller` | `name`, `module`, `service`, `useCase` | `infrastructure/http/<name>/<name>.controller.ts` and `<name>.dto.ts` | One endpoint, one use case, `@ApiTags('<module>')`, request and response DTOs with `class-validator` and OpenAPI metadata. Placeholder HTTP method is `@Post()`. Maps a failed Result through `map<Module>Failure`. Requires the command or query file named by `--use-case` and `<module>.failure.ts`. Updates `<module>.module.ts` `controllers` when that file exists. |
| `nest-orm-entity` | `name`, `module`, `service` | `infrastructure/persistence/<name>.orm-entity.ts` | Persistence class with MikroORM 7 decorators from `@mikro-orm/decorators/legacy`. Requires `domain/<name>.ts`. If `<name>.mikro-orm-repository.ts` already exists, add `MikroOrmModule.forFeature` on the module. |
| `nest-mapper` | `name`, `module`, `service` | `infrastructure/persistence/<name>.mapper.ts` | `toDomain` and `toPersistence` placeholders. Requires the domain entity and the ORM entity. |
| `nest-mikro-orm-repository` | `name`, `module`, `service` | `infrastructure/persistence/<name>.mikro-orm-repository.ts` | Class extends `<Entity>Repository`, injects `EntityManager`, implements each abstract method by throwing until GREEN. Requires domain repository, ORM entity, mapper, errors and Result. Updates `<module>.module.ts` with `useClass` and `MikroOrmModule.forFeature([<Entity>OrmEntity])`. |
| `nest-event` | `name`, `service` | `src/core/events/<name>.event.ts` | Payload with `name`, `version: 1` and a business id field. Does not require a module. |
| `nest-event-publisher` | `name`, `module`, `service` | `modules/<module>/infrastructure/events/<name>.publisher.ts` | Publisher class whose `publish` throws until GREEN. Does not edit the use case. Does not add Redis. |
| `nest-event-consumer` | `name`, `module`, `service`, `useCase` | `modules/<module>/infrastructure/events/<name>.consumer.ts` | Consumer whose `handle` rejects an unsupported version placeholder and invokes the use case. Requires the command or query named by `--use-case`. Does not import another service's repositories or persistence. |

`nest-controller` looks for `application/<useCase>/<useCase>.cmd.ts` or `<useCase>.qry.ts`. If both exist, fail. If neither exists, fail.

`app.module.ts` is `microservices/<service>/src/app.module.ts`, or `src/app/app.module.ts` when that nested file exists, matching `nest-service`.

`<module>.module.ts` is not a separate concern after `nest-module`. Command, query, controller, ORM entity and MikroORM repository update it when it already exists.

Generators do not add `class-validator` or Redis packages. Apply still installs missing runtime packages when a generated file needs them.

## Wiring

Update a composition file only when that file already exists and the artifact being generated is new.

| New artifact | Update when present |
| --- | --- |
| `nest-module` | `app.module.ts` `imports` |
| command or query | `<module>.module.ts` with `useFactory` and `inject: [<Entity>Repository]` |
| controller | `<module>.module.ts` `controllers` |
| ORM entity | `<module>.module.ts` `MikroOrmModule.forFeature` only when the matching MikroORM repository already exists |
| MikroORM repository | `<module>.module.ts` binds the domain repository with `useClass` and registers `forFeature` |
| entity, value object or errors | `index.ts` exports the public type |
| mapper, failure mapper, publisher, consumer, event | no app composition |
| `nest-errors` failure file | written with the errors artifact; later controllers import it |

`index.ts` exports `<Module>Module`, domain entities, value objects and module errors. It does not export use cases, controllers, DTOs, ORM entities, mappers, MikroORM repositories or event adapters.

A command or query generated before the MikroORM repository still registers its factory against the domain repository token. Creating the MikroORM repository later binds that token with `useClass`.

Event publishers are not injected into a use case by the generator. GREEN adds the publish call after a successful `Result`.

## Skill and schema routing

```text
planning → backend-engineer selects the generator
apply    → red test stays mandatory; run the custom generator when the artifact files are needed; GREEN completes placeholders
workspace projects → workspace-engineer nest-service from revision 24
```

| File | Change |
| --- | --- |
| `skills/backend-engineer/SKILL.md` | Hard rule: create these artifacts only with the custom generators. Pause if the plugin is missing. Pause if official Nest generators are requested for these types. |
| `skills/backend-engineer/references/microservices.md` | Point module creation and `app.module.ts` registration at `nest-module`. |
| `skills/backend-engineer/references/domain.md` | Keep rules, dependencies and anti-examples. Point entity, value object, repository and errors at their generators. |
| `skills/backend-engineer/references/application.md` | Keep rules and anti-examples. Point commands and queries at their generators. |
| `skills/backend-engineer/references/http.md` | Keep rules and anti-examples. Point controller, DTO and failure mapping at `nest-controller` and `nest-errors`. |
| `skills/backend-engineer/references/persistence.md` | Keep rules and anti-examples. Point ORM entity, mapper and MikroORM repository at their generators. |
| `skills/backend-engineer/references/module.md` | Keep rules and anti-examples. Point `<module>.module.ts` updates at the wiring table. |
| `skills/backend-engineer/references/events.md` | Keep broker and payload rules. Point payload, publisher and consumer files at their generators. |
| `skills/workspace-engineer/references/monorepo.md` | Keep `nest-service`. Note that feature artifacts inside a service belong to `backend-engineer`. |
| `openspec/schemas/nx-clean-architecture/schema.yaml` | Apply: Nest feature artifacts use the custom generator. Bump version to `26`. |
| `openspec/schemas/nx-clean-architecture/references/change-types/bootstrap.md` | After the Nest project exists, `backend-engineer` runs the feature generators. |
| `openspec/schemas/nx-clean-architecture/references/change-types/feature.md` | Same generator routing for feature work. |
| `openspec/schemas/nx-clean-architecture/README.md` | Troubleshooting row for hand-copied backend cards. |
| `tests/guidance.test.mjs` | Assert schema version `26` and the backend generator commands in the skill. |

Cards keep canonical snippets as the shape the generator emits, not as a copy-paste recipe. `art-director` gains no generators in this revision.

## Errors

| Case | Behavior |
| --- | --- |
| Plugin missing | Agent pauses and asks to reinstall the schema. |
| Service missing | Generator throws. No files change. |
| Module missing | Module-artifact generator throws. |
| Artifact already exists | Generator throws. No files change. |
| `nest-errors` finds either errors or failure file | Generator throws. No files change. |
| Required option missing | Generator schema validation fails. |
| Result package missing or ambiguous | Generator throws. Ask `workspace-engineer` to reuse or create the shared library. |
| Domain repository without entity or errors | Generator throws. |
| Command or query without repository or errors | Generator throws. |
| Controller without use case or failure mapper | Generator throws. |
| Controller `--use-case` matches both a command and a query | Generator throws. |
| ORM entity without domain entity | Generator throws. |
| Persistence mapper without domain entity or ORM entity | Generator throws. |
| MikroORM repository without domain repository, ORM entity, mapper or errors | Generator throws. |
| Event consumer without use case | Generator throws. |
| Generator throws | Nx does not flush the `Tree`. |
| Official Nest generator used for these types | Skill violation. Do not do it. |

Generators do not pause for the NestJS 12 or MikroORM 7 gates. Skills do that before apply.

There is no repair generator for modules written before revision 26.

## Testing

This repository is not an Nx workspace. Tests must not leave a consumer workspace in the tree.

1. **Guidance and install** stay on `node --test`. Assert backend generator commands, schema version `26`, and that install still copies the plugin.
2. **Generator unit tests** run each factory against an Nx `Tree`. Cover existing-artifact failure, missing service or module, Result gates, required predecessor files, paths, `@ApiTags`, MikroORM `legacy` imports, and composition updates for `app.module.ts`, `<module>.module.ts` and `index.ts`.
3. **Smoke** reuses the temporary workspace flow from revisions 24 and 25: `create-nx-workspace@24.1.1`, install the schema, run `nest-service` and `shared-library`. Smoke writes a minimal `Result` export into that library, then runs the backend catalog in dependency order. Assert key files: `<module>.module.ts`, `app.module.ts` import, a command `exec`, a controller `@ApiTags`, a MikroORM repository `extends`, and an event payload `version`. Delete the workspace afterwards.

Default `node --test` runs guidance, install, generator unit tests and smoke. Smoke uses a long timeout. Set `OPENSPEC_SKIP_GENERATOR_SMOKE=1` to skip it. CI does not set that variable. Do not re-run AC-001 through AC-010.

Feature TDD stays in `backend-engineer`. Apply writes the red test before or independently of the generator; the generator never turns that test green.

## Out of scope

- Zensical service pages under `docs/content/` and `skills/backend-engineer/references/documentation/`.
- Publishing the plugin to npm.
- A repair generator for Nest modules created before revision 26.
- Changing approval gates, the eight-artifact graph, checker or archive wrapper.
- Adding Redis, writing migrations, or creating the Testcontainers harness.
- Creating `packages/shared/arch` from a backend generator.
- Editing `nest-service` MikroORM, OpenAPI or Swagger wiring except to keep `app.module.ts` importable.

## Files

Create:

- `plugins/nx-clean-architecture/src/generators/nest-module/**`
- `plugins/nx-clean-architecture/src/generators/nest-entity/**`
- `plugins/nx-clean-architecture/src/generators/nest-value-object/**`
- `plugins/nx-clean-architecture/src/generators/nest-errors/**`
- `plugins/nx-clean-architecture/src/generators/nest-repository/**`
- `plugins/nx-clean-architecture/src/generators/nest-command/**`
- `plugins/nx-clean-architecture/src/generators/nest-query/**`
- `plugins/nx-clean-architecture/src/generators/nest-controller/**`
- `plugins/nx-clean-architecture/src/generators/nest-orm-entity/**`
- `plugins/nx-clean-architecture/src/generators/nest-mapper/**`
- `plugins/nx-clean-architecture/src/generators/nest-mikro-orm-repository/**`
- `plugins/nx-clean-architecture/src/generators/nest-event/**`
- `plugins/nx-clean-architecture/src/generators/nest-event-publisher/**`
- `plugins/nx-clean-architecture/src/generators/nest-event-consumer/**`
- shared backend helpers under `plugins/nx-clean-architecture/src/lib/`
- generator unit tests
- smoke coverage for the backend catalog

Modify:

- `plugins/nx-clean-architecture/generators.json`
- `tests/generators.test.ts`
- `tests/generators.smoke.test.ts`
- `tests/guidance.test.mjs`
- `package.json` if a new unit test file is added
- `skills/backend-engineer/SKILL.md`
- `skills/backend-engineer/references/microservices.md`
- `skills/backend-engineer/references/domain.md`
- `skills/backend-engineer/references/application.md`
- `skills/backend-engineer/references/http.md`
- `skills/backend-engineer/references/persistence.md`
- `skills/backend-engineer/references/module.md`
- `skills/backend-engineer/references/events.md`
- `skills/workspace-engineer/references/monorepo.md`
- `openspec/schemas/nx-clean-architecture/schema.yaml`
- `openspec/schemas/nx-clean-architecture/README.md`
- `openspec/schemas/nx-clean-architecture/references/change-types/bootstrap.md`
- `openspec/schemas/nx-clean-architecture/references/change-types/feature.md`
- `CHANGELOG.md`

`schemas/nx-clean-architecture` stays a symlink to `openspec/schemas/nx-clean-architecture/`.
