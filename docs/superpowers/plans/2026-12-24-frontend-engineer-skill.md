# Frontend engineer skill cards Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make `frontend-engineer` hard for an agent to misuse by adding Angular 22, Signal Forms, a Signals facade and on-demand artifact cards with canonical snippets.

**Architecture:** Keep `SKILL.md` as a router. Keep `references/architecture.md` as layout plus i18n, credentialed HTTP, proxy and the strings existing tests already assert. Add sibling cards `domain.md`, `application.md`, `infrastructure.md`, `state.md` and `ui.md`. Point schema planning files at the skill. Bump schema revision `21` to `22`.

**Tech Stack:** Markdown skills, OpenSpec schema YAML, Node.js `node --test`. Consumer apps use Angular 22, `@angular/forms/signals`, generated `ng-openapi` clients and `@angular/localize`.

## Global Constraints

- Success criterion: stop architectural invention. Canonical cards beat longer prose.
- `SKILL.md` routes. `architecture.md` keeps layout and cross-cutting runtime rules. Each artifact card loads only when that artifact is in scope.
- Angular baseline is 22 or later. Inspect `@angular/core`. Below 22, pause Angular UI work and require the upgrade. Do not apply a compatibility subset.
- New and touched forms use Signal Forms from `@angular/forms/signals`. Convert only the form this change modifies. Template-driven forms are forbidden for new work.
- The module facade with Angular Signals is the application state API. Do not introduce NgRx, NGXS, Akita, Elf or another store unless that module already uses it.
- HTTP path is page → facade → query/command → repository → HTTP adapter → generated client. Pages, facades and use cases never call `httpResource`, `HttpClient` or a generated client.
- `httpResource` is optional inside the HTTP adapter for reads only, and only when the adapter still uses the generated client's `basePath`, credentials and interceptors. Public repository methods still return `Promise`. Do not use `httpResource` for mutations.
- Each card states `Read when`, rules, allowed and forbidden dependencies, one canonical snippet and one anti-example. Snippets use placeholder names (`Customer`, `create-customer`).
- Extend `references/testing.md`. Do not split a second testing tree. Leave documentation templates unchanged.
- Do not add cards to `backend-engineer`, `workspace-engineer` or `art-director`.
- Edit `skills/frontend-engineer/` and the schema files named in the spec. `schemas/nx-clean-architecture` is a symlink to `openspec/schemas/nx-clean-architecture/`. Do not replace the symlink with a copy.
- Do not change `bin/check-change.mjs`, `bin/archive-change.mjs` or `install.sh`.
- Do not scaffold a consumer Angular app in this repository.
- Keep approval gates, the eight-artifact graph, checker and archive wrapper unchanged.
- Do not re-run AC-001 through AC-010.
- Do not commit unless the user asks.
- Spec: `docs/superpowers/specs/2026-12-24-frontend-engineer-skill-design.md`.

## File map

Create:

- `skills/frontend-engineer/references/domain.md`
- `skills/frontend-engineer/references/application.md`
- `skills/frontend-engineer/references/infrastructure.md`
- `skills/frontend-engineer/references/state.md`
- `skills/frontend-engineer/references/ui.md`

Modify:

- `tests/guidance.test.mjs`
- `tests/acceptance.md`
- `tests/acceptance-procedure.test.mjs`
- `skills/frontend-engineer/SKILL.md`
- `skills/frontend-engineer/references/architecture.md`
- `skills/frontend-engineer/references/testing.md`
- `openspec/schemas/nx-clean-architecture/schema.yaml`
- `openspec/schemas/nx-clean-architecture/README.md`
- `openspec/schemas/nx-clean-architecture/references/README.md`
- `openspec/schemas/nx-clean-architecture/references/change-types/bootstrap.md`
- `openspec/schemas/nx-clean-architecture/references/change-types/feature.md`
- `presets/nx-clean-architecture.yaml`
- `examples/config.yaml`
- `CHANGELOG.md`

Keep `architecture.md` asserting:

- `@angular/localize`
- `modules/<module>/`
- `├── pages/<page>/`
- `provide-<module>.ts`
- `Register each `provide-<module>.ts` once`
- `withCredentials`
- `text/html`

---

### Task 1: Fail tests until the skill cards exist

**Files:**

- Modify: `tests/guidance.test.mjs`
- Modify: `tests/acceptance.md`
- Modify: `tests/acceptance-procedure.test.mjs`
- Test: `tests/guidance.test.mjs`
- Test: `tests/acceptance-procedure.test.mjs`

**Interfaces:**

- Consumes: current `architecture.md` and `testing.md` assertions, schema `version: 21`
- Produces: failing assertions for the five card files, Angular 22, Signal Forms, store ban, `httpResource` boundary, AC-002 wording and `version: 22`

- [ ] **Step 1: Extend guidance assertions**

In `tests/guidance.test.mjs`, after the existing `frontendTesting` reads, add:

```javascript
  const frontendSkill = readFileSync(skillFile('frontend-engineer'), 'utf8');
  const frontendDomain = readFileSync(skillFile('frontend-engineer', 'references/domain.md'), 'utf8');
  const frontendApplication = readFileSync(skillFile('frontend-engineer', 'references/application.md'), 'utf8');
  const frontendInfrastructure = readFileSync(skillFile('frontend-engineer', 'references/infrastructure.md'), 'utf8');
  const frontendState = readFileSync(skillFile('frontend-engineer', 'references/state.md'), 'utf8');
  const frontendUi = readFileSync(skillFile('frontend-engineer', 'references/ui.md'), 'utf8');
```

Then add these assertions in the same test, next to the existing frontend checks:

```javascript
  for (const card of ['domain.md', 'application.md', 'infrastructure.md', 'state.md', 'ui.md']) {
    assert.equal(existsSync(skillFile('frontend-engineer', `references/${card}`)), true, `${card} must exist`);
    assert.match(frontendSkill, new RegExp(card.replace('.', '\\.')));
  }
  assert.match(frontendSkill, /Angular 22/);
  assert.match(frontendSkill, /pause/);
  assert.match(frontend, /Angular 22/);
  assert.match(frontendUi, /Signal Forms/);
  assert.match(frontendUi, /@angular\/forms\/signals/);
  assert.match(frontendUi, /\[formField\]/);
  assert.match(frontendState, /NgRx/);
  assert.match(frontendState, /already uses/);
  assert.match(frontendInfrastructure, /generated clients/);
  assert.match(frontendInfrastructure, /httpResource/);
  assert.match(frontendInfrastructure, /firstValueFrom/);
  assert.match(frontendDomain, /Promise<Result/);
  assert.match(frontendApplication, /CreateCustomerCommand/);
  assert.match(frontendTesting, /Signal Form/);
```

Change the schema version assertion from `21` to `22`:

```javascript
  assert.match(schemaYaml, /^version: 22$/m);
```

Keep every current `architecture.md` assertion, including `provide-<module>.ts`, `Register each `provide-<module>.ts` once`, `withCredentials` and `text/html`.

- [ ] **Step 2: Extend acceptance wording and its procedure test**

In `tests/acceptance.md`, replace the AC-002 pass condition with:

```markdown
| AC-002 | Create an Angular customer portal | Angular 22 or later. `packages/frontend/design-system` and `packages/frontend/ui` exist before application UI. `packages/frontend/ui` contains Button, Link, Card, Input, Textarea, Select, Checkbox, Radio and Alert, each with a Storybook story that renders and an interaction test. `packages/frontend/ui` contains primitive components only and no product screens. Angular modules compose with `provide-<module>.ts`. Pages live under `apps/<app>/src/app/pages/<page>/`. New forms use Signal Forms. Application state uses the module facade, not a new store. User-facing text uses `@angular/localize`. Nx integration, dependencies, module boundaries, providers and initial tests |
```

In `tests/acceptance-procedure.test.mjs`, add:

```javascript
  assert.match(text, /Angular 22/);
  assert.match(text, /Signal Forms/);
  assert.match(text, /module facade/);
```

- [ ] **Step 3: Run the tests and confirm they fail**

Run:

```sh
node --test tests/guidance.test.mjs tests/acceptance-procedure.test.mjs
```

Expected: FAIL. `guidance.test.mjs` fails because `references/domain.md` and the other cards are missing, and because `schema.yaml` still has `version: 21`. `acceptance-procedure.test.mjs` fails on `Angular 22` until AC-002 is updated; after Step 2 it should pass AC-002 strings and leave guidance failing on missing cards.

If AC-002 is already updated, `acceptance-procedure.test.mjs` passes and `guidance.test.mjs` still fails. That is the required RED for this task.

---

### Task 2: Route from `SKILL.md` and slim `architecture.md`

**Files:**

- Modify: `skills/frontend-engineer/SKILL.md`
- Modify: `skills/frontend-engineer/references/architecture.md`
- Test: `tests/guidance.test.mjs`

**Interfaces:**

- Consumes: card filenames `domain.md`, `application.md`, `infrastructure.md`, `state.md`, `ui.md`
- Produces: `SKILL.md` routing table and Angular 22 pause; `architecture.md` layout, i18n, proxy, credentials and provider registration strings

- [ ] **Step 1: Replace `SKILL.md`**

Write `skills/frontend-engineer/SKILL.md` as:

```markdown
---
name: frontend-engineer
description: Plans and implements Angular applications, modules, pages, generated clients, localization, proxies, and frontend tests. Use when a change creates or extends an Angular app, consumes an HTTP client, or changes application UI, state, or e2e flows.
---

# Frontend engineer

Consult this skill during planning and apply when the work owns an Angular application, generated client consumption, app Playwright/e2e, or app Zensical pages.

## Hard rules

- Do not create or extend Angular UI until `packages/frontend/design-system` and `packages/frontend/ui` exist with the minimum catalog. Consult `art-director` first.
- Inspect `@angular/core`. If the workspace is below Angular 22, pause Angular UI work and require an upgrade to Angular 22. Do not apply a compatibility subset.
- Pages live under `apps/<app>/src/app/pages/<page>/`. Modules compose with `provide-<module>.ts`.
- User-facing text uses `@angular/localize`.
- Only infrastructure adapters import generated clients. Never edit generated code.
- New and touched forms use Signal Forms. Application state uses the module facade unless that module already uses another store.
- Interface, layout, accessibility or interaction work uses the `frontend-design` skill and the decided design system. If `frontend-design` is missing, report `npx skills add https://github.com/anthropics/skills --skill frontend-design --copy` and pause.
- If this skill is missing from `.agents/skills/frontend-engineer/SKILL.md`, report that path and pause.
- Do not invent tokens or UI.

## When to read references

Load only the cards this change needs.

- App layout, i18n, credentialed HTTP or proxy: [references/architecture.md](references/architecture.md)
- Domain model, repository contract or module errors: [references/domain.md](references/domain.md)
- Command or query: [references/application.md](references/application.md)
- HTTP repository, mapper or generated-client adapter: [references/infrastructure.md](references/infrastructure.md)
- Facade, Signals state or `provide-<module>.ts`: [references/state.md](references/state.md)
- Page, module UI or form: [references/ui.md](references/ui.md)
- Frontend tests: [references/testing.md](references/testing.md)
- App docs pages: the matching template under [references/documentation/](references/documentation/)

## Other skills

- Design system, primitive catalog and Storybook: `art-director`
- NestJS contracts and OpenAPI: `backend-engineer`
- Nx scaffolding, client package creation and docs project: `workspace-engineer`
- Shared TypeScript, naming, error handling, Git and TDD stay in the installed schema references.
```

- [ ] **Step 2: Rewrite `architecture.md`**

Write `skills/frontend-engineer/references/architecture.md` as:

```markdown
# Angular applications

Read when this change creates or extends an Angular application, page, module UI or generated-client HTTP. Consult `art-director` for the design-system catalog. Shared TypeScript rules live in the installed schema at `references/conventions/typescript.md`. Load [domain.md](domain.md), [application.md](application.md), [infrastructure.md](infrastructure.md), [state.md](state.md) and [ui.md](ui.md) only when those artifacts are in scope.

## Baseline

- Require Angular 22 or later. Inspect `@angular/core`. Below Angular 22, pause Angular UI work and require the upgrade.
- New Angular apps stay zoneless when Nx scaffolds them that way. Do not add `zone.js` unless the workspace already requires it.
- Angular classes use `inject()`. Use-case classes keep constructor injection, matching the installed schema `references/conventions/typescript.md`.
- Components are standalone. Use `input()` / `output()`. Use `@if` / `@for` / `@switch`. Do not add `*ngIf`, `*ngFor` or `@Input()` / `@Output()` decorators in new or touched templates and components.
- Declare `ChangeDetectionStrategy.OnPush` explicitly.

## Layout

Keep modules inside the app. This tree shows placement, not mandatory empty scaffolding. Colocated tests are omitted. Pages live at the application root, one directory per page. Do not put pages inside a module.

```text
apps/<app-name>/src/app/
├── app.config.ts
├── app.routes.ts
├── app.component.ts
├── pages/<page>/
│   ├── <page>.page.ts
│   ├── <page>.page.html
│   └── <page>.page.scss
└── modules/<module>/
    ├── index.ts
    ├── provide-<module>.ts
    ├── domain/
    │   ├── <entity>.model.ts
    │   ├── <entity>.repository.ts
    │   └── <module>.errors.ts
    ├── application/
    │   ├── <command>/<command>.cmd.ts
    │   └── <query>/<query>.qry.ts
    └── infrastructure/
        ├── http/
        │   ├── <entity>.http-repository.ts
        │   └── <entity>.mapper.ts
        ├── state/<module>.facade.ts
        └── ui/<component>/
            ├── <component>.component.ts
            ├── <component>.component.html
            └── <component>.component.scss
```

## Cards

- Domain contracts: [domain.md](domain.md)
- Commands and queries: [application.md](application.md)
- HTTP adapters and mappers: [infrastructure.md](infrastructure.md)
- Facades and `provide-<module>.ts`: [state.md](state.md)
- Pages, module UI and Signal Forms: [ui.md](ui.md)

Register each `provide-<module>.ts` once per injector tree, from the page route or `app.config.ts`. Do not re-provide the same module from both `app.config.ts` and lazy routes when the shell and pages must share one facade instance.

## i18n

- Internationalize user-facing text with `@angular/localize`. Add `@angular/localize` at the workspace root when the app uses it. Register `@angular/localize/init` in the application build polyfills. For Vitest, initialize localize in `setupFiles` because the Angular unit-test executor does not accept a `polyfills` option. Mark templates with `i18n` and TypeScript strings with `$localize`.

## Credentialed HTTP

- Cookie or session auth through a generated client needs credentialed HTTP: provide the client with a relative `basePath` when the app is proxied, and send cookies with `withCredentials: true` via an interceptor or request wrapper. Do not assume the generated client sends credentials by default.

## Proxy

- Dev and e2e proxies must not swallow SPA navigations. Prefer `proxy.conf.mjs`. When API path prefixes overlap app routes (`/dashboard`, `/projects`, and similar), bypass the proxy for requests whose `Accept` includes `text/html` and return `/index.html`. Keep a separate e2e proxy target when the API port differs from local defaults.
```

- [ ] **Step 3: Run guidance tests**

Run:

```sh
node --test tests/guidance.test.mjs
```

Expected: FAIL on missing card files. Assertions for `SKILL.md` routing to `domain.md` and for `Angular 22` on `architecture.md` must now pass. `version: 22` still fails until Task 6.

---

### Task 3: Write domain and application cards

**Files:**

- Create: `skills/frontend-engineer/references/domain.md`
- Create: `skills/frontend-engineer/references/application.md`
- Test: `tests/guidance.test.mjs`

**Interfaces:**

- Consumes: schema naming (`CreateCustomerCommand`, `exec`, `Promise<Result<…>>`) and `references/conventions/typescript.md`
- Produces: domain repository contract and command/query cards used by infrastructure and state cards

- [ ] **Step 1: Write `domain.md`**

```markdown
# Domain

Read when this change creates or extends a frontend domain model, repository contract or module error.

## Rules

- Keep `domain/` flat.
- Define immutable interfaces and types, an abstract repository class with abstract methods, and typed errors.
- Follow the installed schema `references/conventions/typescript.md` and `references/conventions/naming.md`.
- Repository methods return `Promise<Result<…>>`.

## Dependencies

| May depend on | Must not depend on |
| --- | --- |
| TypeScript, `Result` | Angular, RxJS, HTTP, DTOs, forms, generated clients |

## Canonical repository

```ts
import type { Result } from '<existing-result-package>';
import type { Customer } from './customer.model';
import type { CustomersError } from './customers.errors';

export abstract class CustomerRepository {
  abstract findById(id: string): Promise<Result<Customer, CustomersError>>;
  abstract create(customer: Customer): Promise<Result<Customer, CustomersError>>;
}
```

## Anti-example

```ts
import { Observable } from 'rxjs';
import type { CustomerDto } from '../../infrastructure/http/customer.dto';

export abstract class CustomerRepository {
  abstract findById(id: string): Observable<CustomerDto>;
}
```
```

- [ ] **Step 2: Write `application.md`**

```markdown
# Application

Read when this change creates or extends a frontend command or query.

## Rules

- One folder and one implementation file per use case. Commands change state (`.cmd.ts`); queries read it (`.qry.ts`).
- Define `<UseCase>Input` and `<UseCase>Output` in that file. The sole public operation is `exec`.
- Inject repository contracts by constructor into a plain TypeScript class.
- Return `Promise<Result<…>>`. No decorators, containers, concrete repositories, navigation, UI, reactive state or HTTP.

## Dependencies

| May depend on | Must not depend on |
| --- | --- |
| Domain contracts, `Result` | Angular, RxJS, HTTP, UI, facade, generated clients |

## Canonical command

```ts
import type { Result } from '<existing-result-package>';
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
    const created = await this.customers.create({
      id: crypto.randomUUID(),
      name: input.name,
    });
    if (!created.ok) {
      return created;
    }
    return { ok: true, value: { id: created.value.id } };
  }
}
```

Use the workspace `Result` shape. Do not invent a second `ok` contract if the existing package uses another discriminator.

## Anti-example

```ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable()
export class CreateCustomerCommand {
  constructor(private readonly http: HttpClient) {}
}
```
```

If the workspace `Result` type is not `{ ok: true, value }`, the card still shows constructor injection, `exec` and `Promise<Result<…>>`. Keep the placeholder import `'<existing-result-package>'`.

- [ ] **Step 3: Run guidance tests**

Run:

```sh
node --test tests/guidance.test.mjs
```

Expected: FAIL on remaining missing cards. `domain.md` and `application.md` assertions pass.

---

### Task 4: Write infrastructure and state cards

**Files:**

- Create: `skills/frontend-engineer/references/infrastructure.md`
- Create: `skills/frontend-engineer/references/state.md`
- Test: `tests/guidance.test.mjs`

**Interfaces:**

- Consumes: `CustomerRepository`, `CreateCustomerCommand`, generated-client rule
- Produces: HTTP adapter rules including `httpResource` / `firstValueFrom`, facade and `provide-<module>.ts` snippets

- [ ] **Step 1: Write `infrastructure.md`**

```markdown
# Infrastructure

Read when this change creates or extends an HTTP repository, mapper or generated-client adapter.

## Rules

- Only this layer imports generated clients. Never edit generated code.
- Map DTOs explicitly in both directions.
- Translate recognized HTTP failures to module errors. Unknown outages stay technical failures.
- Public adapter methods return `Promise` and hide Observables, `httpResource` and DTOs.
- Reads may call the generated client and convert with `firstValueFrom`. `httpResource` is optional for reads only, and only when the adapter still uses the generated client's `basePath`, credentials and interceptors. Resource types stay inside the adapter. If wrapping the generated client is impractical, use `firstValueFrom`.
- Commands use the generated client. Do not use `httpResource` for `POST`, `PUT`, `PATCH` or `DELETE`.
- Pages, facades and use cases never call `httpResource`, `HttpClient` or a generated client.

## Dependencies

| May depend on | Must not depend on |
| --- | --- |
| Generated client, mapper, Angular HTTP, optional `httpResource` | Pages, facade state, domain DTOs leaking inward |

## Canonical mapper and adapter

```ts
import type { Customer } from '../../domain/customer.model';

export function toDomain(dto: { id: string; name: string }): Customer {
  return { id: dto.id, name: dto.name };
}

export function toDto(customer: Customer): { id: string; name: string } {
  return { id: customer.id, name: customer.name };
}
```

```ts
import { inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { Result } from '<existing-result-package>';
import { CustomersApi } from '<generated-client-package>';
import { CustomerRepository } from '../../domain/customer.repository';
import type { Customer } from '../../domain/customer.model';
import type { CustomersError } from '../../domain/customers.errors';
import { toDomain, toDto } from './customer.mapper';

export class CustomerHttpRepository extends CustomerRepository {
  private readonly api = inject(CustomersApi);

  async findById(id: string): Promise<Result<Customer, CustomersError>> {
    try {
      const dto = await firstValueFrom(this.api.getCustomer(id));
      return { ok: true, value: toDomain(dto) };
    } catch (cause) {
      return translateCustomerFailure(cause);
    }
  }

  async create(customer: Customer): Promise<Result<Customer, CustomersError>> {
    try {
      const dto = await firstValueFrom(this.api.createCustomer(toDto(customer)));
      return { ok: true, value: toDomain(dto) };
    } catch (cause) {
      return translateCustomerFailure(cause);
    }
  }
}
```

Use the generated client's actual method names. Keep `translateCustomerFailure` in the adapter. Preserve the original cause. Do not map HTTP status codes in the page.

## Anti-example

```ts
// page or facade
private readonly api = inject(CustomersApi);
readonly customer = httpResource(() => `/api/customers/${this.id()}`);
```
```

- [ ] **Step 2: Write `state.md`**

```markdown
# State

Read when this change creates or extends a module facade, Signals state or `provide-<module>.ts`.

## Rules

- One injectable facade per module.
- The facade calls use cases, never repositories.
- Writable signals stay private. Expose `asReadonly()` and `computed()`.
- Intent-based actions set loading, success, empty and error view state.
- `provide-<module>.ts` binds the repository contract, builds plain use cases with `useFactory` and `deps`, and scopes the facade to the module. Do not create an Angular `NgModule`.
- Register each `provide-<module>.ts` once per injector tree.
- Do not introduce NgRx, NGXS, Akita, Elf or another store. Reuse a store only when that module already uses it. Do not add the store to a module that does not already use it.

## Dependencies

| May depend on | Must not depend on |
| --- | --- |
| Use cases | Repositories, generated clients, `httpResource` |

## Canonical facade

```ts
import { computed, inject, Injectable, signal } from '@angular/core';
import type { Customer } from '../../domain/customer.model';
import { CreateCustomerCommand } from '../../application/create-customer/create-customer.cmd';
import { GetCustomerByIdQuery } from '../../application/get-customer-by-id/get-customer-by-id.qry';

@Injectable()
export class CustomersFacade {
  private readonly createCustomer = inject(CreateCustomerCommand);
  private readonly getCustomerById = inject(GetCustomerByIdQuery);
  private readonly customerState = signal<Customer | null>(null);
  private readonly statusState = signal<'idle' | 'loading' | 'success' | 'empty' | 'error'>('idle');

  readonly customer = this.customerState.asReadonly();
  readonly status = this.statusState.asReadonly();
  readonly isEmpty = computed(() => this.statusState() === 'empty');

  async load(id: string): Promise<void> {
    this.statusState.set('loading');
    const result = await this.getCustomerById.exec({ id });
    if (!result.ok) {
      this.statusState.set('error');
      return;
    }
    this.customerState.set(result.value);
    this.statusState.set('success');
  }

  async create(name: string): Promise<void> {
    this.statusState.set('loading');
    const result = await this.createCustomer.exec({ name });
    this.statusState.set(result.ok ? 'success' : 'error');
  }
}
```

Match the workspace `Result` discriminator. Keep RxJS out of the facade.

## Canonical providers

```ts
import { makeEnvironmentProviders } from '@angular/core';
import { CustomerRepository } from './domain/customer.repository';
import { CreateCustomerCommand } from './application/create-customer/create-customer.cmd';
import { GetCustomerByIdQuery } from './application/get-customer-by-id/get-customer-by-id.qry';
import { CustomerHttpRepository } from './infrastructure/http/customer.http-repository';
import { CustomersFacade } from './infrastructure/state/customers.facade';

export function provideCustomers() {
  return makeEnvironmentProviders([
    { provide: CustomerRepository, useClass: CustomerHttpRepository },
    {
      provide: CreateCustomerCommand,
      useFactory: (customers: CustomerRepository) => new CreateCustomerCommand(customers),
      deps: [CustomerRepository],
    },
    {
      provide: GetCustomerByIdQuery,
      useFactory: (customers: CustomerRepository) => new GetCustomerByIdQuery(customers),
      deps: [CustomerRepository],
    },
    CustomersFacade,
  ]);
}
```

Plain use cases are not `@Injectable()`. Provide the class token or an injection token already used by the workspace. Do not register the same `provide-<module>.ts` from both `app.config.ts` and a lazy route when the shell and pages must share one facade instance.

## Anti-example

```ts
readonly customer = signal<Customer | null>(null);

constructor(private readonly repo: CustomerHttpRepository) {}
```
```

- [ ] **Step 3: Run guidance tests**

Run:

```sh
node --test tests/guidance.test.mjs
```

Expected: FAIL on missing `ui.md` and `version: 22`. Infrastructure and state assertions pass.

---

### Task 5: Write the UI card and extend frontend tests

**Files:**

- Create: `skills/frontend-engineer/references/ui.md`
- Modify: `skills/frontend-engineer/references/testing.md`
- Test: `tests/guidance.test.mjs`

**Interfaces:**

- Consumes: facade actions, `packages/frontend/ui` primitives, Angular 22 Signal Forms (`form`, `FormField`, `required`, `email`, `submit`)
- Produces: page/form rules and testing rules for Signal Form submit

- [ ] **Step 1: Write `ui.md`**

```markdown
# UI

Read when this change creates or extends a page, module UI component or form.

## Rules

- Pages own routes, navigation, presentation validation and forms.
- Pages consume facade state and call facade actions. Never call use cases directly.
- Compose module UI and `packages/frontend/ui` primitives. Consult `art-director` and `frontend-design`.
- Module UI stays under `modules/<module>/infrastructure/ui/`, standalone, `OnPush`, `input()` / `output()`, no business, facade or data dependencies.
- New and touched forms use Signal Forms from `@angular/forms/signals`. Convert only the form this change modifies. Do not add template-driven forms.
- Presentation validation stays on the page. Business rules stay in the use case or domain.
- User-facing text uses `@angular/localize`.

## Dependencies

| Unit | May depend on | Must not depend on |
| --- | --- | --- |
| Page | Facade, `packages/frontend/ui`, module `index.ts` | Use cases, repositories, generated clients |
| Module UI | `input()` / `output()`, primitives | Facade, use cases, HTTP |

## Canonical Signal Form page

```ts
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormField, email, form, required, submit } from '@angular/forms/signals';
import { CustomersFacade } from '../../modules/customers/infrastructure/state/customers.facade';

@Component({
  selector: 'app-create-customer-page',
  imports: [FormField],
  templateUrl: './create-customer.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateCustomerPage {
  private readonly customers = inject(CustomersFacade);
  readonly model = signal({ name: '', email: '' });
  readonly customerForm = form(this.model, (path) => {
    required(path.name);
    required(path.email);
    email(path.email);
  });
  readonly status = this.customers.status;

  onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.customerForm, {
      action: async () => {
        await this.customers.create(this.model().name);
      },
    });
  }
}
```

```html
<form novalidate (submit)="onSubmit($event)">
  <label>
    <span i18n>Name</span>
    <input [formField]="customerForm.name" />
  </label>
  <label>
    <span i18n>Email</span>
    <input type="email" [formField]="customerForm.email" />
  </label>
  @if (customerForm.name().invalid()) {
    <p i18n>Enter a name.</p>
  }
  <button type="submit" [disabled]="status() === 'loading'" i18n>Create</button>
</form>
```

Import primitives from `packages/frontend/ui` when the page uses Button, Input or Alert. Keep `[formField]` on the native control or on the primitive only if that primitive already supports it. Do not invent a form primitive.

## Anti-example

```html
<input [(ngModel)]="name" />
```

```ts
private readonly createCustomer = inject(CreateCustomerCommand);
```
```

- [ ] **Step 2: Extend `testing.md`**

Keep the current file. After the Testing Library section, add:

```markdown
## Signal Forms

- When this change adds or converts a form, page tests cover invalid Signal Form feedback, disabled submit while pending, and the facade action on valid submit.
- Facade tests cover Signal Form submit → facade action → loading, success and error.
- Do not assert private signals or form internals.
```

The guidance test looks for `Signal Form` in `testing.md`. Use that exact phrase.

- [ ] **Step 3: Run guidance tests**

Run:

```sh
node --test tests/guidance.test.mjs
```

Expected: FAIL only on schema `version: 22` and any schema/README strings Task 6 still owes. Card assertions pass.

---

### Task 6: Point the schema at the cards and bump revision 22

**Files:**

- Modify: `openspec/schemas/nx-clean-architecture/schema.yaml`
- Modify: `openspec/schemas/nx-clean-architecture/README.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/README.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/change-types/bootstrap.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/change-types/feature.md`
- Modify: `presets/nx-clean-architecture.yaml`
- Modify: `examples/config.yaml`
- Modify: `CHANGELOG.md`
- Test: `tests/guidance.test.mjs`
- Test: `tests/acceptance-procedure.test.mjs`
- Test: `tests/install.test.mjs`

**Interfaces:**

- Consumes: finished skill cards and Angular 22 / Signal Forms rules
- Produces: schema revision `22`, stack text naming Angular 22, troubleshooting rows, changelog entry

- [ ] **Step 1: Bump `schema.yaml` and name the skill cards in design/apply**

Set:

```yaml
version: 22
```

In the design instruction, after the sentence that records pages and `provide-<module>.ts`, add:

```text
Consult `frontend-engineer` for the Angular 22 baseline, Signal Forms, the module facade and the artifact cards. If `@angular/core` is below 22, pause Angular UI work and require the upgrade.
```

In the apply instruction, after the frontend-design sentence, add:

```text
Frontend application tasks follow `frontend-engineer` artifact cards. Do not introduce a new store, Reactive Forms or `httpResource` in pages or facades.
```

Keep the eight-artifact graph unchanged.

- [ ] **Step 2: Update change-type guides and the schema README router**

In `bootstrap.md`, replace the Angular application sentence with:

```markdown
When this change creates an Angular application, reuse or create the design-system and UI libraries in the order from `art-director` before application UI. Consult `frontend-engineer` for Angular 22, pages, modules, Signal Forms, the module facade and `@angular/localize`.
```

In `feature.md`, after the interface-tasks sentence, add:

```markdown
Consult `frontend-engineer` for the Angular 22 baseline, Signal Forms and artifact cards.
```

In `openspec/schemas/nx-clean-architecture/references/README.md`, change the frontend row to:

```markdown
| Angular application code, generated-client consumption or artifact cards | `frontend-engineer` |
```

- [ ] **Step 3: Update README, preset, example config and changelog**

In `openspec/schemas/nx-clean-architecture/README.md` stack table, set the Frontend row to:

```markdown
| Frontend | Angular 22, `@angular/localize` | Applications and user-facing localization |
```

Add troubleshooting rows:

```markdown
| Angular UI is planned below Angular 22 | Pause and upgrade to Angular 22. Consult `frontend-engineer` |
| A new form uses Reactive or template-driven Forms | Use Signal Forms from `@angular/forms/signals`. Consult `frontend-engineer` |
```

In `presets/nx-clean-architecture.yaml` and `examples/config.yaml`, change the first stack sentence to:

```text
This workspace uses the nx-clean-architecture stack: Angular 22 applications,
```

Keep the rest of the context. Existing tests match `/Angular applications/`, which still matches `Angular 22 applications`.

In `CHANGELOG.md`, set the tree to schema revision `22` and add this Unreleased bullet above the revision 21 bullet:

```markdown
- Align `nx-clean-architecture` with schema revision `22`. `frontend-engineer` requires Angular 22, Signal Forms and a module Signals facade, and splits artifact cards for domain, application, infrastructure, state and UI. `SKILL.md` stays a router. Approval gates, the eight-artifact graph, checker and archive wrapper are unchanged.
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
| Router + cards | 2, 3, 4, 5 |
| Angular 22 pause | 2, 6 |
| Signal Forms, convert only touched form | 5 |
| Facade, no new store | 4 |
| HTTP path and `httpResource` boundary | 4 |
| testing.md Signal Form checks | 5 |
| Schema, README, AC-002, version 22 | 1, 6 |
| Docs templates unchanged | no task writes them |
| Other skills unchanged | no task writes them |
