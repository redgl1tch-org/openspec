# Backend engineer skill cards

Date: 2026-12-24
Status: approved
Schema: `nx-clean-architecture` revision `22` → `23`

## Goal

Make `backend-engineer` hard for an agent to misuse. Keep the current layout, NestJS + MikroORM + PostgreSQL stack, OpenAPI module tags, non-production `/docs`, Testcontainers evidence, Redis-only-when-needed events rule and service documentation templates. Add NestJS 12 and MikroORM 7 baselines, rich domain entities, and one on-demand card per artifact with a canonical snippet, allowed dependencies and a short anti-example. `SKILL.md` stays a router.

Do not scaffold a consumer NestJS service in this repository. Do not add TypeORM, Prisma, `assets/` copy-paste trees, or a second persistence path that skips repository contracts.

## Why

`skills/backend-engineer/references/microservices.md` is about 74 lines of rules and no artifact examples. Agents fill the gaps: controllers call repositories or `EntityManager`, domain entities carry MikroORM decorators, DTOs leak inward, modules become anemic services, and events publish `Result` objects or ORM models. The schema already requires `modules/<module>/`, one controller per use case, MikroORM under `src/core/persistence/` and Testcontainers. It never shows the shape of an entity, value object, command, controller, mapper, MikroORM repository or Nest module.

Nx `24.1.1`, the acceptance baseline, scaffolds NestJS 12. MikroORM current is 7.x. NestJS 12 is ESM-only, so new Nest 12 apps default to Vitest.

## Decisions

| Topic | Decision |
| --- | --- |
| Success | Stop architectural invention. Canonical cards beat longer prose. |
| Approach | `SKILL.md` routes. `microservices.md` keeps layout and cross-cutting runtime rules. Each artifact card is a sibling reference, loaded only when that artifact is in scope. |
| NestJS baseline | NestJS 12 or later, matching the NestJS line Nx 24.1 scaffolds. Inspect `@nestjs/core` in the consumer workspace. |
| Older NestJS | If `@nestjs/core` is below 12 and this change would create or extend a NestJS service, pause and require an upgrade to NestJS 12 before that service work. Do not apply a compatibility subset. |
| MikroORM baseline | MikroORM 7 or later for a service this change creates or extends. Inspect `@mikro-orm/core`. Below 7, pause and require the upgrade. |
| Other ORMs | TypeORM, Prisma or another ORM: pause unless that service already uses it. Do not introduce a second ORM. New services use MikroORM 7. |
| Domain | Entity classes enforce invariants. Value objects for concepts with their own rules. Abstract repository classes. Typed business errors. No MikroORM, NestJS or HTTP types in `domain/`. |
| HTTP path | controller → use case → repository contract → MikroORM adapter. Controllers never inject repositories or `EntityManager`. |
| Events | Keep `events.md`. Add canonical snippets for payload, publisher and consumer. |
| Card shape | Each card states `Read when`, rules, allowed and forbidden dependencies, one canonical TypeScript snippet, and one anti-example. Snippets use placeholder names (`Customer`, `create-customer`), not a second sample product. |
| Testing | Extend `references/testing.md`. Do not split a second testing tree. |
| Docs templates | Leave `references/documentation/` unchanged. |
| Other skills | Do not add cards to `frontend-engineer`, `workspace-engineer` or `art-director` in this change. Frontend cards from revision 22 stay. |
| Rule owner | `skills/backend-engineer/`. Schema files point at the skill when a NestJS service is in scope. |
| Revision | Bump `schema.yaml` `version` to `23`. Update `CHANGELOG.md` and the guidance test that asserts the version. |
| Commit | Do not commit unless the user asks. |

## Layout

```text
skills/backend-engineer/
├── SKILL.md
└── references/
    ├── microservices.md
    ├── domain.md
    ├── application.md
    ├── http.md
    ├── persistence.md
    ├── module.md
    ├── events.md
    ├── testing.md
    └── documentation/
        ├── service-technical.md
        ├── service-engineering.md
        └── service-product.md
```

`SKILL.md` lists every card with its read trigger. It does not paste snippets.

## `SKILL.md`

Keep the current hard rules, then add:

- Inspect `@nestjs/core`. Below NestJS 12, pause NestJS service work and require the upgrade.
- Inspect `@mikro-orm/core` when the service uses MikroORM. Below MikroORM 7, pause and require the upgrade.
- If the service uses TypeORM, Prisma or another ORM, pause unless that service already uses it. New services use MikroORM 7.
- Domain entities are classes with invariants. Persistence entities stay in infrastructure.
- Load only the cards this change needs.

`When to read references` becomes:

| Read when | Card |
| --- | --- |
| Service layout, MikroORM wiring, Swagger runtime, transactions or migrations | [references/microservices.md](references/microservices.md) |
| Domain entity, value object, repository contract or module errors | [references/domain.md](references/domain.md) |
| Command or query | [references/application.md](references/application.md) |
| Controller, DTO or OpenAPI operation metadata | [references/http.md](references/http.md) |
| ORM entity, MikroORM repository or persistence mapper | [references/persistence.md](references/persistence.md) |
| Nest `<module>.module.ts` | [references/module.md](references/module.md) |
| Events published or consumed | [references/events.md](references/events.md) |
| Backend tests | [references/testing.md](references/testing.md) |
| Service docs pages | the matching template under [references/documentation/](references/documentation/) |

A change that adds create-customer reads `microservices.md` once if layout or wiring is new, then `domain.md`, `application.md`, `http.md`, `persistence.md`, `module.md` and `testing.md` as those artifacts appear. It opens `events.md` only when this change publishes or consumes events. It does not open unused cards.

## `microservices.md`

Keep these strings, because existing tests assert them on this file:

- `modules/<module>/`
- `core/persistence/`
- `@nestjs/swagger`
- `/docs-json`
- `SwaggerModule.setup('docs'`
- `NODE_ENV`
- `setGlobalPrefix`
- `@ApiTags('<module>')`
- `auth`
- `organizations`
- `forRootAsync`

Keep:

- The `microservices/<service-name>/src/` tree, including `modules/` rather than `domains/`
- OpenAPI generation, module tags, Swagger UI at `/docs` and JSON at `/docs-json` outside production
- MikroORM wiring under `src/core/persistence/` with `forRootAsync`
- RequestContext isolation, unit of work, failed `Result` does not commit
- Versioned migrations, no production schema sync, service table ownership

Move domain, HTTP operation, module persistence and Nest module composition rules to the cards. Replace those sections with one-line pointers.

Add:

- Require NestJS 12 or later. Inspect `@nestjs/core`. Below NestJS 12, pause service work and require the upgrade.
- Require MikroORM 7 or later when the service uses MikroORM. On MikroORM 7, import entity decorators from `@mikro-orm/decorators/legacy` and set `ReflectMetadataProvider` unless the service has already migrated to the new decorator model.
- New NestJS 12 apps keep the unit runner `@nx/nest` scaffolds, which is Vitest. Do not switch an existing Jest project to Vitest unless the approved scope includes that migration.

## Data flow

```text
HTTP request
  → controller
    → command.exec or query.exec
      → repository contract
        → MikroORM adapter
          → PostgreSQL
```

Events, when present:

```text
successful command
  → publisher in infrastructure
    → broker
      → consumer in the consuming service infrastructure
        → use case
```

| Layer | May depend on | Must not depend on |
| --- | --- | --- |
| `domain/` | TypeScript, `Result` | NestJS, MikroORM, HTTP, DTOs, events broker |
| `application/` | domain contracts, `Result` | NestJS HTTP, MikroORM, controllers, ORM entities |
| HTTP controller / DTO | one use case, class-validator, OpenAPI metadata | repositories, `EntityManager`, domain invariants |
| Persistence adapter | MikroORM, mapper, domain contracts | controllers, HTTP DTOs leaking inward |
| Nest module | controllers, adapters, use-case factories | another module's repositories or persistence |
| Event consumer | use case | producer repositories or persistence |

Queries and commands stay the only application entry. Controllers never become a shortcut around that chain.

## Cards

Each new card uses this shape:

1. Title
2. `Read when …`
3. Rules
4. Allowed / forbidden dependencies
5. Canonical snippet
6. Anti-example

### `domain.md`

- Keep `domain/` flat and framework-free.
- Entity classes enforce invariants. Use value objects for concepts with their own rules.
- Abstract repository classes with abstract methods. Typed business errors.
- Follow the installed schema `references/conventions/typescript.md` and `references/conventions/naming.md`.
- Canonical: `customer.ts` entity, `email.vo.ts` or equivalent when the change needs a value object, `customer.repository.ts` abstract class whose methods return `Promise<Result<…>>`.
- Anti-example: domain entity with `@Entity()` from MikroORM, or an anemic interface whose invariants live in the controller.

### `application.md`

- One folder and one file per use case, matching schema naming: `<command>.cmd.ts`, `<query>.qry.ts`.
- `<UseCase>Input`, `<UseCase>Output`, `exec`, `Promise<Result<…>>`.
- Constructor-injected repository contracts.
- Canonical: `CreateCustomerCommand.exec`.
- Anti-example: `@Injectable()` command that injects `EntityManager`, or a controller that contains the business rule.
- Plain use-case classes stay free of NestJS decorators, matching `references/conventions/typescript.md`. The Nest module builds them with `useFactory`.

### `http.md`

- Each HTTP operation has exactly two implementation files: `<use-case>.controller.ts` and `<use-case>.dto.ts`.
- One controller exposes one endpoint and invokes one use case.
- Convert inputs and map results. No business logic or repository access.
- Request and response DTOs, `class-validator`, optional `class-transformer` and OpenAPI metadata live in the DTO file.
- Put `@ApiTags('<module>')` on the controller class. The tag is the kebab-case folder name under `modules/<module>/`. Each controller declares exactly one module tag.
- Never export DTO classes to the frontend.
- Canonical: `create-customer.controller.ts` plus `create-customer.dto.ts`.
- Anti-example: controller injecting `CustomerMikroOrmRepository`; missing `@ApiTags`; two endpoints on one controller.

### `persistence.md`

- Keep module entities, repositories and mappers under `modules/<module>/infrastructure/persistence/`.
- Keep MikroORM metadata, relations, indexes and constraints on separate persistence entities.
- Fulfill repository contracts through explicit `toDomain` and `toPersistence` mappers. Never expose ORM types inward.
- Canonical: `customer.orm-entity.ts`, `customer.mikro-orm-repository.ts`, `customer.mapper.ts`.
- Anti-example: repository returning the ORM entity to the use case; domain importing `@mikro-orm/core`.

### `module.md`

- In `<module>.module.ts`, register controllers and persistence entities with `@Module`, bind repository implementations, build use cases with `useFactory` and `inject`, and export only public providers consistent with `index.ts`.
- Canonical: `customers.module.ts`.
- Anti-example: use case listed as a Nest `@Injectable()` provider with repository injection through the controller; exporting the MikroORM repository from the module.

### `events.md`

Keep the current when-to-use, broker, payload, consumer, impact and verification rules, including `NestJS microservices` because an existing test asserts that phrase.

Add:

- Canonical payload type with name, version and dedicated fields.
- Canonical publisher that emits only after a successful `Result`.
- Canonical consumer that invokes a use case.
- Anti-example: publishing a domain entity, ORM model, HTTP DTO or `Result`; consumer importing the producer repository.

## Errors

Keep `references/conventions/error-handling.md` as the shared owner.

- Use case: typed `Result` with business errors. HTTP codes stay out of inner layers.
- Controller or exception filter: map business failures to documented HTTP responses. Unexpected failures use a consistent response shape without internal details.
- Persistence adapter: translate recognized constraint failures to module errors. Unknown outages stay technical failures.
- Do not present an unknown outage as a business rejection.

## Testing

Keep the current unit runner rule, Supertest contract checks, Swagger runtime checks, OpenAPI module tag checks, Testcontainers PostgreSQL, atomicity proofs and BLOCKED infrastructure recording.

Add:

- Domain unit tests cover entity invariants and value-object rejection.
- Controller tests or Supertest cover DTO validation failures without asserting repository calls from the controller.
- Persistence integration tests round-trip `toDomain` / `toPersistence` against PostgreSQL.
- When this change publishes or consumes events, keep the current broker verification rules.

## Schema, README and tests

Point NestJS planning at the NestJS 12 and MikroORM 7 pauses and the new cards. Do not copy card snippets into the schema.

Update at least:

- `openspec/schemas/nx-clean-architecture/schema.yaml` (`version: 23`, and the design/apply sentences that already name `backend-engineer` when a NestJS service is in scope)
- `openspec/schemas/nx-clean-architecture/README.md` backend stack line, plus troubleshooting rows for NestJS below 12, MikroORM below 7, and a controller that talks to a repository
- `openspec/schemas/nx-clean-architecture/references/change-types/bootstrap.md` and `feature.md` so NestJS service work consults `backend-engineer` for the NestJS 12 baseline, MikroORM 7 and artifact cards
- `openspec/schemas/nx-clean-architecture/references/README.md` backend row, so it names the artifact cards
- `presets/nx-clean-architecture.yaml` and `examples/config.yaml` stack text, so consumer context names NestJS 12 and MikroORM 7
- `CHANGELOG.md`
- `tests/guidance.test.mjs`
- `tests/acceptance.md` AC-003
- `tests/acceptance-procedure.test.mjs`, adding NestJS 12 and MikroORM 7 assertions for AC-003
- `tests/install.test.mjs` stack-text assertions that currently match `/NestJS microservices/`

`schemas/nx-clean-architecture` is a symlink to `openspec/schemas/nx-clean-architecture/` and stays aligned.

If the stack sentence becomes `NestJS 12 microservices`, update every test that currently matches `/NestJS microservices/` so it matches the new sentence. `/NestJS microservices/` does not match `NestJS 12 microservices`.

`tests/guidance.test.mjs` currently reads `references/microservices.md` for layout, OpenAPI, Swagger and `forRootAsync`. Keep those strings on `microservices.md`. Keep `events.md` matching `/NestJS microservices/`. Add assertions that:

- `SKILL.md` routes to `domain.md`, `application.md`, `http.md`, `persistence.md` and `module.md`
- each new card file exists
- `domain.md` requires entity invariants and forbids MikroORM in domain
- `http.md` requires one controller per use case and `@ApiTags`
- `persistence.md` requires `toDomain` / `toPersistence` and keeps ORM types out of inner layers
- `module.md` requires `useFactory`
- `events.md` still covers publish on success and no publish on a failed `Result`, and now includes a payload or consumer snippet marker such as `version`
- `SKILL.md` or `microservices.md` requires NestJS 12 and MikroORM 7 and a pause below those baselines
- schema `version` is `23`

`install.sh` already copies `skills/backend-engineer/` as a directory. New card files ship with that copy.

Update `tests/acceptance.md` AC-003 so creating the NestJS customer service requires NestJS 12, MikroORM 7 under `src/core/persistence/`, and controllers that invoke use cases rather than repositories.

Do not modify NEXUS, `bin/check-change.mjs`, `bin/archive-change.mjs`, `install.sh` or documentation templates.

## Out of scope

- Rewriting `frontend-engineer` again
- Compatibility guidance for NestJS 11 or MikroORM 6
- Making TypeORM or Prisma a supported default
- Changing Zensical templates, OpenAPI tag rules or Testcontainers evidence rules except where tests must keep passing
- Adding Redis to a change that has no asynchronous consumers

## Files

Create:

- `skills/backend-engineer/references/domain.md`
- `skills/backend-engineer/references/application.md`
- `skills/backend-engineer/references/http.md`
- `skills/backend-engineer/references/persistence.md`
- `skills/backend-engineer/references/module.md`

Modify:

- `skills/backend-engineer/SKILL.md`
- `skills/backend-engineer/references/microservices.md`
- `skills/backend-engineer/references/events.md`
- `skills/backend-engineer/references/testing.md`
- `openspec/schemas/nx-clean-architecture/schema.yaml`
- `openspec/schemas/nx-clean-architecture/README.md`
- `openspec/schemas/nx-clean-architecture/references/README.md`
- `openspec/schemas/nx-clean-architecture/references/change-types/bootstrap.md`
- `openspec/schemas/nx-clean-architecture/references/change-types/feature.md`
- `CHANGELOG.md`
- `tests/guidance.test.mjs`
- `tests/acceptance.md`
- `tests/acceptance-procedure.test.mjs`
- `tests/install.test.mjs`
- `presets/nx-clean-architecture.yaml`
- `examples/config.yaml`

