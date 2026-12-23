# Backend engineer skill cards Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make `backend-engineer` hard for an agent to misuse by adding NestJS 12, MikroORM 7, rich domain entities and on-demand artifact cards with canonical snippets.

**Architecture:** Keep `SKILL.md` as a router. Keep `references/microservices.md` as layout plus MikroORM wiring, Swagger runtime, transactions and the strings existing tests already assert. Add sibling cards `domain.md`, `application.md`, `http.md`, `persistence.md` and `module.md`. Extend `events.md` with snippets. Point schema planning files at the skill. Bump schema revision `22` to `23`.

**Tech Stack:** Markdown skills, OpenSpec schema YAML, Node.js `node --test`. Consumer services use NestJS 12, MikroORM 7, PostgreSQL, `@nestjs/swagger` and Testcontainers.

## Global Constraints

- Success criterion: stop architectural invention. Canonical cards beat longer prose.
- `SKILL.md` routes. `microservices.md` keeps layout and cross-cutting runtime rules. Each artifact card loads only when that artifact is in scope.
- NestJS baseline is 12 or later. Inspect `@nestjs/core`. Below 12, pause NestJS service work and require the upgrade. Do not apply a compatibility subset.
- MikroORM baseline is 7 or later when the service uses MikroORM. Inspect `@mikro-orm/core`. Below 7, pause and require the upgrade.
- TypeORM, Prisma or another ORM: pause unless that service already uses it. New services use MikroORM 7.
- Domain entities are classes with invariants. Value objects for concepts with their own rules. No MikroORM, NestJS or HTTP types in `domain/`.
- HTTP path is controller → use case → repository contract → MikroORM adapter. Controllers never inject repositories or `EntityManager`.
- Keep `events.md`. Add canonical snippets for payload, publisher and consumer.
- Each card states `Read when`, rules, allowed and forbidden dependencies, one canonical snippet and one anti-example. Snippets use placeholder names (`Customer`, `create-customer`).
- Extend `references/testing.md`. Do not split a second testing tree. Leave documentation templates unchanged.
- Do not add cards to `frontend-engineer`, `workspace-engineer` or `art-director`. Frontend cards from revision 22 stay.
- Edit `skills/backend-engineer/` and the schema files named in the spec. `schemas/nx-clean-architecture` is a symlink to `openspec/schemas/nx-clean-architecture/`. Do not replace the symlink with a copy.
- Do not change `bin/check-change.mjs`, `bin/archive-change.mjs` or `install.sh`.
- Do not scaffold a consumer NestJS service in this repository.
- Keep approval gates, the eight-artifact graph, checker and archive wrapper unchanged.
- Do not re-run AC-001 through AC-010.
- Do not commit unless the user asks.
- Spec: `docs/superpowers/specs/2026-12-24-backend-engineer-skill-design.md`.

## File map

Create:

- `skills/backend-engineer/references/domain.md`
- `skills/backend-engineer/references/application.md`
- `skills/backend-engineer/references/http.md`
- `skills/backend-engineer/references/persistence.md`
- `skills/backend-engineer/references/module.md`

Modify:

- `tests/guidance.test.mjs`
- `tests/acceptance.md`
- `tests/acceptance-procedure.test.mjs`
- `tests/install.test.mjs`
- `skills/backend-engineer/SKILL.md`
- `skills/backend-engineer/references/microservices.md`
- `skills/backend-engineer/references/events.md`
- `skills/backend-engineer/references/testing.md`
- `openspec/schemas/nx-clean-architecture/schema.yaml`
- `openspec/schemas/nx-clean-architecture/README.md`
- `openspec/schemas/nx-clean-architecture/references/README.md`
- `openspec/schemas/nx-clean-architecture/references/change-types/bootstrap.md`
- `openspec/schemas/nx-clean-architecture/references/change-types/feature.md`
- `presets/nx-clean-architecture.yaml`
- `examples/config.yaml`
- `CHANGELOG.md`

Keep `microservices.md` asserting:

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

Keep `events.md` asserting `NestJS microservices` and `Redis`.

If the stack sentence becomes `NestJS 12 microservices`, `/NestJS microservices/` does not match it. Update those test regexes to `/NestJS 12 microservices/`.

---

### Task 1: Fail tests until the skill cards exist

**Files:**

- Modify: `tests/guidance.test.mjs`
- Modify: `tests/acceptance.md`
- Modify: `tests/acceptance-procedure.test.mjs`
- Test: `tests/guidance.test.mjs`
- Test: `tests/acceptance-procedure.test.mjs`

**Interfaces:**

- Consumes: current `microservices.md`, `events.md` and `testing.md` assertions, schema `version: 22`
- Produces: failing assertions for the five card files, NestJS 12, MikroORM 7, AC-003 wording and `version: 23`

- [ ] **Step 1: Extend guidance assertions**

In `tests/guidance.test.mjs`, after the existing `microservices` read, add:

```javascript
  const backendSkill = readFileSync(skillFile('backend-engineer'), 'utf8');
  const backendDomain = readFileSync(skillFile('backend-engineer', 'references/domain.md'), 'utf8');
  const backendApplication = readFileSync(skillFile('backend-engineer', 'references/application.md'), 'utf8');
  const backendHttp = readFileSync(skillFile('backend-engineer', 'references/http.md'), 'utf8');
  const backendPersistence = readFileSync(skillFile('backend-engineer', 'references/persistence.md'), 'utf8');
  const backendModule = readFileSync(skillFile('backend-engineer', 'references/module.md'), 'utf8');
```

Then add these assertions next to the existing microservices checks:

```javascript
  for (const card of ['domain.md', 'application.md', 'http.md', 'persistence.md', 'module.md']) {
    assert.equal(existsSync(skillFile('backend-engineer', `references/${card}`)), true, `${card} must exist`);
    assert.match(backendSkill, new RegExp(card.replace('.', '\\.')));
  }
  assert.match(backendSkill, /NestJS 12/);
  assert.match(backendSkill, /MikroORM 7/);
  assert.match(backendSkill, /pause/);
  assert.match(microservices, /NestJS 12/);
  assert.match(microservices, /MikroORM 7/);
  assert.match(backendDomain, /invariants/);
  assert.match(backendDomain, /@mikro-orm/);
  assert.match(backendApplication, /CreateCustomerCommand/);
  assert.match(backendHttp, /@ApiTags/);
  assert.match(backendHttp, /one endpoint/);
  assert.match(backendPersistence, /toDomain/);
  assert.match(backendPersistence, /toPersistence/);
  assert.match(backendModule, /useFactory/);
  assert.match(events, /version/);
  assert.match(events, /failed `Result`|failed Result/);
```

Change the schema version assertion from `22` to `23`:

```javascript
  assert.match(schemaYaml, /^version: 23$/m);
```

Keep every current `microservices.md` assertion listed in the file map. Keep `assert.match(events, /NestJS microservices/)`.

- [ ] **Step 2: Extend acceptance wording and its procedure test**

In `tests/acceptance.md`, replace the AC-003 pass condition with:

```markdown
| AC-003 | Create a NestJS customer service | NestJS 12 or later. PostgreSQL, MikroORM 7 under `src/core/persistence/`, configuration, migrations and Testcontainers integration tests. Controllers invoke use cases and do not inject repositories. OpenAPI is generated with `@nestjs/swagger`. Unit tests use the runner scaffolded by that workspace's `@nx/nest` |
```

In `tests/acceptance-procedure.test.mjs`, add:

```javascript
  assert.match(text, /NestJS 12/);
  assert.match(text, /MikroORM 7/);
  assert.match(text, /Controllers invoke use cases/);
```

- [ ] **Step 3: Run the tests and confirm they fail**

Run:

```sh
node --test tests/guidance.test.mjs tests/acceptance-procedure.test.mjs
```

Expected: FAIL. `guidance.test.mjs` fails because `references/domain.md` and the other cards are missing, and because `schema.yaml` still has `version: 22`. After Step 2, `acceptance-procedure.test.mjs` should pass the new AC-003 strings.

---

### Task 2: Route from `SKILL.md` and slim `microservices.md`

**Files:**

- Modify: `skills/backend-engineer/SKILL.md`
- Modify: `skills/backend-engineer/references/microservices.md`
- Test: `tests/guidance.test.mjs`

**Interfaces:**

- Consumes: card filenames `domain.md`, `application.md`, `http.md`, `persistence.md`, `module.md`
- Produces: `SKILL.md` routing table and NestJS 12 / MikroORM 7 pauses; `microservices.md` layout and existing asserted strings

- [ ] **Step 1: Replace `SKILL.md`**

Write `skills/backend-engineer/SKILL.md` as:

```markdown
---
name: backend-engineer
description: Plans and implements NestJS microservices, MikroORM persistence, OpenAPI, Testcontainers, events, and service documentation. Use when a change creates or touches a backend service, HTTP contract, PostgreSQL schema, or Redis events.
---

# Backend engineer

Consult this skill during planning and apply when the work owns a NestJS service, MikroORM wiring, OpenAPI, Testcontainers checks, events, `packages/backend/`, or service Zensical pages.

## Hard rules

- Keep each service independently deployable. Feature code lives under `modules/<module>/`.
- Inspect `@nestjs/core`. If the workspace is below NestJS 12, pause NestJS service work and require an upgrade to NestJS 12. Do not apply a compatibility subset.
- Inspect `@mikro-orm/core` when the service uses MikroORM. If it is below MikroORM 7, pause and require the upgrade.
- If the service uses TypeORM, Prisma or another ORM, pause unless that service already uses it. New services use MikroORM 7.
- Keep MikroORM wiring under `src/core/persistence/` with runtime env (`forRootAsync`).
- Domain entities are classes with invariants. Persistence entities stay in infrastructure.
- Generate OpenAPI with `@nestjs/swagger`. Tag each business operation with its module folder name.
- Serve Swagger UI at `/docs` and OpenAPI JSON at `/docs-json` outside production.
- Prove integration against PostgreSQL with Testcontainers. An in-memory fake is not evidence.
- Reuse an existing broker. Add Redis only when this change needs events and the workspace has none.
- If this skill is missing from `.agents/skills/backend-engineer/SKILL.md`, report that path and pause.

## When to read references

Load only the cards this change needs.

- Service layout, MikroORM wiring, Swagger runtime, transactions or migrations: [references/microservices.md](references/microservices.md)
- Domain entity, value object, repository contract or module errors: [references/domain.md](references/domain.md)
- Command or query: [references/application.md](references/application.md)
- Controller, DTO or OpenAPI operation metadata: [references/http.md](references/http.md)
- ORM entity, MikroORM repository or persistence mapper: [references/persistence.md](references/persistence.md)
- Nest `<module>.module.ts`: [references/module.md](references/module.md)
- Events published or consumed: [references/events.md](references/events.md)
- Backend tests: [references/testing.md](references/testing.md)
- Service docs pages: the matching template under [references/documentation/](references/documentation/)

## Other skills

- Nx scaffolding and generated-client package creation: `workspace-engineer`
- Angular consumers and client regeneration: `frontend-engineer`
- Shared TypeScript, naming, error handling, Git and TDD stay in the installed schema references.
```

- [ ] **Step 2: Rewrite `microservices.md`**

Keep the current layout tree, OpenAPI/Swagger sections, MikroORM wiring, transactions, migrations and verification. Replace Domain, the per-operation HTTP rules, Module persistence and Nest module sections with pointers. Add the NestJS 12 and MikroORM 7 baseline.

Write `skills/backend-engineer/references/microservices.md` as:

```markdown
# NestJS microservices

Read when this change creates or touches a NestJS service, OpenAPI runtime, or MikroORM persistence. Shared TypeScript rules live in the installed schema at `references/conventions/typescript.md`. Load [domain.md](domain.md), [application.md](application.md), [http.md](http.md), [persistence.md](persistence.md) and [module.md](module.md) only when those artifacts are in scope.

## Baseline

- Require NestJS 12 or later. Inspect `@nestjs/core`. Below NestJS 12, pause service work and require the upgrade.
- Require MikroORM 7 or later when the service uses MikroORM. Inspect `@mikro-orm/core`. Below MikroORM 7, pause and require the upgrade.
- On MikroORM 7, import entity decorators from `@mikro-orm/decorators/legacy` and set `ReflectMetadataProvider` unless the service has already migrated to the new decorator model.
- New NestJS 12 apps keep the unit runner `@nx/nest` scaffolds, which is Vitest. Do not switch an existing Jest project to Vitest unless the approved scope includes that migration.

## Layout

Keep each service independently deployable. Use the following layout as needed, excluding tests. Group feature code under `modules/`, not `domains/`. Keep the inner DDD layer named `domain/`.

```text
microservices/<service-name>/src/
├── main.ts
├── app.module.ts
├── config/
├── core/
│   └── persistence/
│       ├── mikro-orm.config.ts
│       └── unit-of-work.interceptor.ts
├── migrations/
└── modules/<module>/
    ├── index.ts
    ├── <module>.module.ts
    ├── domain/
    │   ├── <entity>.ts
    │   ├── <value-object>.vo.ts
    │   ├── <entity>.repository.ts
    │   └── <module>.errors.ts
    ├── application/
    │   ├── <command>/<command>.cmd.ts
    │   └── <query>/<query>.qry.ts
    └── infrastructure/
        ├── http/<use-case>/
        │   ├── <use-case>.controller.ts
        │   └── <use-case>.dto.ts
        └── persistence/
            ├── <entity>.orm-entity.ts
            ├── <entity>.mikro-orm-repository.ts
            └── <entity>.mapper.ts
```

## Cards

- Domain entities and repositories: [domain.md](domain.md)
- Commands and queries: [application.md](application.md)
- Controllers and DTOs: [http.md](http.md)
- MikroORM adapters and mappers: [persistence.md](persistence.md)
- Nest modules: [module.md](module.md)

## HTTP and OpenAPI

- Generate OpenAPI from NestJS with `@nestjs/swagger`. Consult `workspace-engineer` for compiled generation and client pitfalls. Never export DTO classes to the frontend. Compiled generation and `/docs-json` use the same module tags. `/docs` groups operations by those tags. Do not change `ng-openapi` generation because of module tags. Do not add `/docs` or `/docs-json` as tagged business operations.
- Put `@ApiTags('<module>')` on the controller class. The tag is the kebab-case folder name under `modules/<module>/`, such as `auth` or `organizations`. Each controller declares exactly one module tag.
- Outside production, serve Swagger UI at `/docs` and the OpenAPI JSON at `/docs-json`. Mount them in `main.ts` with `SwaggerModule.setup('docs', …)` after the Nest app is created and before `listen`. Treat unset `NODE_ENV` as non-production. When `NODE_ENV` is `production`, do not call `SwaggerModule.setup`; `GET /docs` and `GET /docs-json` return 404. If the service uses `setGlobalPrefix`, mount Swagger outside that prefix so the paths stay `/docs` and `/docs-json`. Serve the same OpenAPI document generated for clients. Runtime Swagger does not replace the compiled generation target. Do not add `/docs` to a module controller or to the service OpenAPI paths.
- A change that touches a NestJS service mounts these routes when they are missing. When module tags are missing, add `@ApiTags('<module>')` on each HTTP controller.

## MikroORM wiring

- Keep service-wide MikroORM wiring in `src/core/persistence/`: MikroORM config, request persistence context, unit of work and the PostgreSQL switch. Use `MikroOrmModule.forRootAsync` (or equivalent) so database host, port and credentials are read at runtime. Do not capture `DATABASE_URL` or Nest env at import time when tests or local runs inject Testcontainers ports after module load. On MikroORM 7, use `@mikro-orm/decorators/legacy` with `ReflectMetadataProvider` unless the service has already migrated to the new decorator model.

## Transactions and RequestContext

- Isolate the persistence context per request. `RequestContext` forks the EntityManager; assert request isolation, not identity equality with the root EM. Express atomic operations through an ORM-independent boundary. A failed `Result` returns normally: explicitly prevent commits for business failures and technical exceptions. Verify both against PostgreSQL.

## Migrations and service boundaries

- Review and version every structural migration. Disable production schema synchronization. Document recovery before destructive changes. Each service owns its tables; communicate via HTTP contracts or events only. Follow [events.md](events.md).

## Verification

- Prove repository queries, constraints, migrations and rollback with Testcontainers and real PostgreSQL. Do not treat an in-memory fake as integration evidence.
```

- [ ] **Step 3: Run guidance tests**

Run:

```sh
node --test tests/guidance.test.mjs
```

Expected: FAIL on missing card files. Assertions for `SKILL.md` routing to `domain.md` and for `NestJS 12` on `microservices.md` must now pass. `version: 23` still fails until Task 6.

---

### Task 3: Write domain and application cards

**Files:**

- Create: `skills/backend-engineer/references/domain.md`
- Create: `skills/backend-engineer/references/application.md`
- Test: `tests/guidance.test.mjs`

**Interfaces:**

- Consumes: schema naming (`CreateCustomerCommand`, `exec`, `Promise<Result<…>>`) and `references/conventions/typescript.md`
- Produces: domain entity/repository card and command/query card used by HTTP, persistence and module cards

- [ ] **Step 1: Write `domain.md`**

```markdown
# Domain

Read when this change creates or extends a backend domain entity, value object, repository contract or module error.

## Rules

- Keep `domain/` flat and framework-free.
- Entity classes enforce invariants. Use value objects for concepts with their own rules.
- Define abstract repository classes with abstract methods and typed business errors.
- Follow the installed schema `references/conventions/typescript.md` and `references/conventions/naming.md`.
- Repository methods return `Promise<Result<…>>`.
- Do not put MikroORM, NestJS or HTTP types in `domain/`.

## Dependencies

| May depend on | Must not depend on |
| --- | --- |
| TypeScript, `Result` | NestJS, MikroORM, HTTP, DTOs, event brokers |

## Canonical entity and repository

```ts
import type { Result } from '<existing-result-package>';
import type { CustomersError } from './customers.errors';

export class Customer {
  private constructor(
    readonly id: string,
    readonly name: string,
  ) {}

  static create(id: string, name: string): Result<Customer, CustomersError> {
    const trimmed = name.trim();
    if (trimmed.length === 0) {
      return { ok: false, error: { code: 'CUSTOMER_NAME_REQUIRED' } };
    }
    return { ok: true, value: new Customer(id, trimmed) };
  }
}

export abstract class CustomerRepository {
  abstract findById(id: string): Promise<Result<Customer, CustomersError>>;
  abstract save(customer: Customer): Promise<Result<Customer, CustomersError>>;
}
```

Use the workspace `Result` shape. Do not invent a second discriminator if the existing package uses another one.

## Anti-example

```ts
import { Entity, PrimaryKey, Property } from '@mikro-orm/decorators/legacy';

@Entity()
export class Customer {
  @PrimaryKey()
  id!: string;

  @Property()
  name!: string;
}
```
```

- [ ] **Step 2: Write `application.md`**

```markdown
# Application

Read when this change creates or extends a backend command or query.

## Rules

- One folder and one implementation file per use case. Commands change state (`.cmd.ts`); queries read it (`.qry.ts`).
- Define `<UseCase>Input` and `<UseCase>Output` in that file. The sole public operation is `exec`.
- Inject repository contracts by constructor into a plain TypeScript class.
- Return `Promise<Result<…>>`. No NestJS decorators, containers, concrete repositories, HTTP or ORM.
- The Nest module builds the use case with `useFactory` and `inject`.

## Dependencies

| May depend on | Must not depend on |
| --- | --- |
| Domain contracts, `Result` | NestJS HTTP, MikroORM, controllers, ORM entities |

## Canonical command

```ts
import type { Result } from '<existing-result-package>';
import { Customer } from '../domain/customer';
import { CustomerRepository } from '../domain/customer.repository';
import type { CustomersError } from '../domain/customers.errors';

export interface CreateCustomerInput {
  readonly name: string;
}

export interface CreateCustomerOutput {
  readonly id: string;
}

export class CreateCustomerCommand {
  constructor(private readonly customers: CustomerRepository) {}

  async exec(
    input: CreateCustomerInput,
  ): Promise<Result<CreateCustomerOutput, CustomersError>> {
    const customer = Customer.create(crypto.randomUUID(), input.name);
    if (!customer.ok) {
      return customer;
    }
    const saved = await this.customers.save(customer.value);
    if (!saved.ok) {
      return saved;
    }
    return { ok: true, value: { id: saved.value.id } };
  }
}
```

## Anti-example

```ts
import { Injectable } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/postgresql';

@Injectable()
export class CreateCustomerCommand {
  constructor(private readonly em: EntityManager) {}
}
```
```

- [ ] **Step 3: Run guidance tests**

Run:

```sh
node --test tests/guidance.test.mjs
```

Expected: FAIL on remaining missing cards. `domain.md` and `application.md` assertions pass.

---

### Task 4: Write HTTP, persistence and module cards

**Files:**

- Create: `skills/backend-engineer/references/http.md`
- Create: `skills/backend-engineer/references/persistence.md`
- Create: `skills/backend-engineer/references/module.md`
- Test: `tests/guidance.test.mjs`

**Interfaces:**

- Consumes: `Customer`, `CustomerRepository`, `CreateCustomerCommand`
- Produces: controller/DTO, MikroORM adapter and Nest module snippets

- [ ] **Step 1: Write `http.md`**

```markdown
# HTTP

Read when this change creates or extends a controller, DTO or OpenAPI operation metadata.

## Rules

- Each HTTP operation has exactly two implementation files: `<use-case>.controller.ts` and `<use-case>.dto.ts`.
- One controller exposes one endpoint and invokes one use case.
- Convert inputs and map results. No business logic or repository access.
- Keep request and response DTOs, `class-validator`, optional `class-transformer` transformations and request or response OpenAPI metadata in the DTO file.
- Put `@ApiTags('<module>')` on the controller class. The tag is the kebab-case folder name under `modules/<module>/`. Each controller declares exactly one module tag.
- Never export DTO classes to the frontend.
- Map a failed `Result` to the documented HTTP response. Do not put HTTP codes in the use case.

## Dependencies

| May depend on | Must not depend on |
| --- | --- |
| One use case, class-validator, OpenAPI metadata | Repositories, `EntityManager`, domain invariants |

## Canonical controller and DTO

```ts
import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CreateCustomerCommand } from '../../../application/create-customer/create-customer.cmd';
import { CreateCustomerRequestDto, CreateCustomerResponseDto } from './create-customer.dto';

@ApiTags('customers')
@Controller('customers')
export class CreateCustomerController {
  constructor(private readonly createCustomer: CreateCustomerCommand) {}

  @Post()
  async handle(@Body() body: CreateCustomerRequestDto): Promise<CreateCustomerResponseDto> {
    const result = await this.createCustomer.exec({ name: body.name });
    if (!result.ok) {
      throw mapCustomersFailure(result.error);
    }
    return { id: result.value.id };
  }
}
```

```ts
import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class CreateCustomerRequestDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  name!: string;
}

export class CreateCustomerResponseDto {
  @ApiProperty()
  id!: string;
}
```

Keep `mapCustomersFailure` in HTTP infrastructure. Use the actual module folder name in `@ApiTags`.

## Anti-example

```ts
@Controller('customers')
export class CustomersController {
  constructor(private readonly customers: CustomerMikroOrmRepository) {}

  @Post()
  create() {}

  @Get(':id')
  get() {}
}
```
```

The guidance test looks for `@ApiTags` and `one endpoint` in `http.md`. Keep both phrases.

- [ ] **Step 2: Write `persistence.md`**

```markdown
# Persistence

Read when this change creates or extends an ORM entity, MikroORM repository or persistence mapper.

## Rules

- Keep module entities, repositories and mappers under `modules/<module>/infrastructure/persistence/`.
- Keep MikroORM metadata, relations, indexes and constraints on separate persistence entities.
- Import MikroORM 7 entity decorators from `@mikro-orm/decorators/legacy` unless the service has already migrated to the new decorator model.
- Fulfill repository contracts through explicit `toDomain` and `toPersistence` mappers.
- Never expose ORM types inward.
- Translate recognized constraint failures to module errors. Unknown outages stay technical failures.

## Dependencies

| May depend on | Must not depend on |
| --- | --- |
| MikroORM, mapper, domain contracts | Controllers, HTTP DTOs leaking inward |

## Canonical mapper and adapter

```ts
import { Customer } from '../../domain/customer';
import { CustomerOrmEntity } from './customer.orm-entity';

export function toDomain(entity: CustomerOrmEntity): Customer {
  const customer = Customer.create(entity.id, entity.name);
  if (!customer.ok) {
    throw new Error('Persisted customer violated a domain invariant');
  }
  return customer.value;
}

export function toPersistence(customer: Customer): CustomerOrmEntity {
  const entity = new CustomerOrmEntity();
  entity.id = customer.id;
  entity.name = customer.name;
  return entity;
}
```

```ts
import { EntityManager } from '@mikro-orm/postgresql';
import type { Result } from '<existing-result-package>';
import { Customer } from '../../domain/customer';
import { CustomerRepository } from '../../domain/customer.repository';
import type { CustomersError } from '../../domain/customers.errors';
import { CustomerOrmEntity } from './customer.orm-entity';
import { toDomain, toPersistence } from './customer.mapper';

export class CustomerMikroOrmRepository extends CustomerRepository {
  constructor(private readonly em: EntityManager) {}

  async findById(id: string): Promise<Result<Customer, CustomersError>> {
    const entity = await this.em.findOne(CustomerOrmEntity, { id });
    if (!entity) {
      return { ok: false, error: { code: 'CUSTOMER_NOT_FOUND' } };
    }
    return { ok: true, value: toDomain(entity) };
  }

  async save(customer: Customer): Promise<Result<Customer, CustomersError>> {
    const entity = toPersistence(customer);
    await this.em.persistAndFlush(entity);
    return { ok: true, value: customer };
  }
}
```

Inject the request-scoped `EntityManager` already provided by MikroORM. Do not create a second ORM context in the repository.

## Anti-example

```ts
async findById(id: string): Promise<CustomerOrmEntity | null> {
  return this.em.findOne(CustomerOrmEntity, { id });
}
```
```

- [ ] **Step 3: Write `module.md`**

```markdown
# Nest module

Read when this change creates or extends `<module>.module.ts`.

## Rules

- Register controllers and persistence entities with `@Module`.
- Bind repository implementations to domain contracts.
- Build plain use cases with `useFactory` and `inject`.
- Export only public providers consistent with `index.ts`.
- Do not export MikroORM repositories or ORM entities.

## Dependencies

| May depend on | Must not depend on |
| --- | --- |
| Controllers, adapters, use-case factories | Another module's repositories or persistence |

## Canonical module

```ts
import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { CustomerRepository } from './domain/customer.repository';
import { CreateCustomerCommand } from './application/create-customer/create-customer.cmd';
import { CreateCustomerController } from './infrastructure/http/create-customer/create-customer.controller';
import { CustomerOrmEntity } from './infrastructure/persistence/customer.orm-entity';
import { CustomerMikroOrmRepository } from './infrastructure/persistence/customer.mikro-orm-repository';

@Module({
  imports: [MikroOrmModule.forFeature([CustomerOrmEntity])],
  controllers: [CreateCustomerController],
  providers: [
    { provide: CustomerRepository, useClass: CustomerMikroOrmRepository },
    {
      provide: CreateCustomerCommand,
      useFactory: (customers: CustomerRepository) => new CreateCustomerCommand(customers),
      inject: [CustomerRepository],
    },
  ],
})
export class CustomersModule {}
```

Plain use cases are not `@Injectable()`. Provide the class token or an injection token already used by the workspace.

## Anti-example

```ts
@Module({
  controllers: [CreateCustomerController],
  providers: [CreateCustomerCommand, CustomerMikroOrmRepository],
  exports: [CustomerMikroOrmRepository],
})
export class CustomersModule {}
```
```

- [ ] **Step 4: Run guidance tests**

Run:

```sh
node --test tests/guidance.test.mjs
```

Expected: FAIL on `events.md` snippet markers if Task 5 is not done, and on `version: 23`. HTTP, persistence and module assertions pass.

---

### Task 5: Extend events and backend tests

**Files:**

- Modify: `skills/backend-engineer/references/events.md`
- Modify: `skills/backend-engineer/references/testing.md`
- Test: `tests/guidance.test.mjs`

**Interfaces:**

- Consumes: current events rules, including `NestJS microservices` and `Redis`
- Produces: payload/publisher/consumer snippets and extra test rules

- [ ] **Step 1: Append snippets to `events.md`**

Keep the entire current file, including the sentence `plan Redis with the NestJS microservices Redis transporter`. Append:

````markdown
## Canonical payload

```ts
export interface CustomerCreatedEvent {
  readonly name: 'customers.customer-created';
  readonly version: 1;
  readonly customerId: string;
}
```

## Canonical publisher

Publish only after a successful `Result`. Do not publish domain entities, ORM models, HTTP DTOs or `Result` objects.

```ts
if (!result.ok) {
  return result;
}
await this.events.publish({
  name: 'customers.customer-created',
  version: 1,
  customerId: result.value.id,
});
```

## Canonical consumer

```ts
async handle(event: CustomerCreatedEvent): Promise<void> {
  if (event.version !== 1) {
    throw new Error('Unsupported customer-created version');
  }
  await this.syncCustomer.exec({ id: event.customerId });
}
```

The consumer lives in the consuming service infrastructure and invokes a use case. It does not import the producer repository.

## Anti-example

```ts
await this.events.publish(customerOrmEntity);
await this.events.publish(result);
```
````

- [ ] **Step 2: Extend `testing.md`**

Keep the current file. After the Unit section, add:

```markdown
## Domain and HTTP

- Domain unit tests cover entity invariants and value-object rejection.
- Controller tests or Supertest cover DTO validation failures. Do not assert repository calls from the controller.

## Persistence mapping

- Persistence integration tests round-trip `toDomain` / `toPersistence` against PostgreSQL.
```

- [ ] **Step 3: Run guidance tests**

Run:

```sh
node --test tests/guidance.test.mjs
```

Expected: FAIL only on schema `version: 23` and stack-text updates Task 6 still owes. Card and events assertions pass. `events.md` still matches `/NestJS microservices/`.

---

### Task 6: Point the schema at the cards and bump revision 23

**Files:**

- Modify: `openspec/schemas/nx-clean-architecture/schema.yaml`
- Modify: `openspec/schemas/nx-clean-architecture/README.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/README.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/change-types/bootstrap.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/change-types/feature.md`
- Modify: `presets/nx-clean-architecture.yaml`
- Modify: `examples/config.yaml`
- Modify: `CHANGELOG.md`
- Modify: `tests/guidance.test.mjs`
- Modify: `tests/install.test.mjs`
- Test: `tests/guidance.test.mjs`
- Test: `tests/acceptance-procedure.test.mjs`
- Test: `tests/install.test.mjs`

**Interfaces:**

- Consumes: finished skill cards and NestJS 12 / MikroORM 7 rules
- Produces: schema revision `23`, stack text naming NestJS 12 and MikroORM 7, troubleshooting rows, changelog entry

- [ ] **Step 1: Bump `schema.yaml` and name the skill cards in design/apply**

Set:

```yaml
version: 23
```

In the design instruction, after the frontend-engineer Angular 22 sentence, add:

```text
When a NestJS service is in scope, consult `backend-engineer` for the NestJS 12 baseline, MikroORM 7 and the artifact cards. If `@nestjs/core` is below 12, pause service work and require the upgrade. If the service uses MikroORM below 7, pause and require the upgrade.
```

In the apply instruction, after the frontend artifact-cards sentence, add:

```text
Backend service tasks follow `backend-engineer` artifact cards. Do not let controllers inject repositories or `EntityManager`. Do not put MikroORM decorators on domain entities.
```

Keep the eight-artifact graph unchanged.

- [ ] **Step 2: Update change-type guides and the schema README router**

In `bootstrap.md`, replace the NestJS sentence with:

```markdown
When this change creates a NestJS service, consult `backend-engineer` for NestJS 12, layout, MikroORM 7 `forRootAsync`, compiled OpenAPI, module tags, artifact cards and non-production `/docs`. Consult `workspace-engineer` for generated clients when a frontend in this change consumes the service. Add Testcontainers integration against PostgreSQL.
```

In `feature.md`, after the frontend-engineer cards sentence, add:

```markdown
When this change creates or extends a NestJS service, consult `backend-engineer` for the NestJS 12 baseline, MikroORM 7 and artifact cards.
```

In `openspec/schemas/nx-clean-architecture/references/README.md`, change the backend row to:

```markdown
| NestJS service, OpenAPI runtime, MikroORM, events or artifact cards | `backend-engineer` |
```

- [ ] **Step 3: Update README, preset, example config, tests and changelog**

In `openspec/schemas/nx-clean-architecture/README.md` stack table, set the Backend row to:

```markdown
| Backend and persistence | NestJS 12, MikroORM 7, PostgreSQL | Microservices and relational persistence |
```

Add troubleshooting rows:

```markdown
| NestJS service work is planned below NestJS 12 | Pause and upgrade to NestJS 12. Consult `backend-engineer` |
| A service uses MikroORM below 7 | Pause and upgrade to MikroORM 7. Consult `backend-engineer` |
| A controller injects a repository or `EntityManager` | Invoke one use case from the controller. Consult `backend-engineer` |
```

In `presets/nx-clean-architecture.yaml` and `examples/config.yaml`, change:

```text
  NestJS microservices, MikroORM, PostgreSQL, strict TypeScript, typed Result
```

to:

```text
  NestJS 12 microservices, MikroORM 7, PostgreSQL, strict TypeScript, typed Result
```

Update every test that currently matches `/NestJS microservices/` against consumer context so it matches `/NestJS 12 microservices/`. That includes:

- `tests/guidance.test.mjs` (`apply.context`, `contexts[id]`, and the `doesNotMatch` prompt guard)
- `tests/install.test.mjs` (`createdConfig`)

Do not change `assert.match(events, /NestJS microservices/)`. That assertion reads `events.md`, which keeps the NestJS microservices Redis transporter sentence.

In `CHANGELOG.md`, set the tree to schema revision `23` and add this Unreleased bullet above the revision 22 bullet:

```markdown
- Align `nx-clean-architecture` with schema revision `23`. `backend-engineer` requires NestJS 12 and MikroORM 7, keeps rich domain entities, and splits artifact cards for domain, application, HTTP, persistence and the Nest module. `events.md` gains payload, publisher and consumer snippets. `SKILL.md` stays a router. Approval gates, the eight-artifact graph, checker and archive wrapper are unchanged.
```

- [ ] **Step 4: Run the repository tests**

Run:

```sh
node --test tests/guidance.test.mjs tests/acceptance-procedure.test.mjs tests/install.test.mjs
```

Expected: PASS.

Then run the full suite:

```sh
node --test
```

Expected: PASS.

If `openspec schema validate nx-clean-architecture` is available, run it and expect success.

Do not run consumer acceptance AC-001 through AC-010 in this repository.

---

## Spec coverage

| Spec requirement | Task |
| --- | --- |
| Router + cards | 2, 3, 4 |
| NestJS 12 and MikroORM 7 pauses | 2, 6 |
| Rich domain entities | 3 |
| Controller → use case path | 4 |
| events.md snippets | 5 |
| testing.md extras | 5 |
| Schema, README, AC-003, version 23 | 1, 6 |
| Docs templates unchanged | no task writes them |
| Other skills unchanged | no task writes them |
| `/NestJS microservices/` regex update | 6 |
