# Frontend engineer skill cards

Date: 2026-12-24
Status: approved
Schema: `nx-clean-architecture` revision `21` → `22`

## Goal

Make `frontend-engineer` hard for an agent to misuse. Keep the current layout, layer chain, generated-client rule, `@angular/localize`, proxy, credentialed HTTP and Playwright correctives. Add an Angular 22 baseline, Signal Forms, a Signals-only module facade, and one on-demand card per artifact with a canonical snippet, allowed dependencies and a short anti-example. `SKILL.md` stays a router.

Do not scaffold a consumer Angular app in this repository. Do not add NgRx, `assets/` copy-paste trees, or a second HTTP path that skips generated clients.

## Why

`skills/frontend-engineer/references/architecture.md` is about 68 lines of rules and no artifact examples. Agents fill the gaps: pages call use cases or generated clients, facades mix RxJS with writable signals, forms appear as template-driven or untyped Reactive Forms, and extra stores appear beside the facade. The schema already requires Signals, standalone `provide-<module>.ts` and pages that own forms. It never shows the shape of a repository, command, query, mapper, facade or Signal Form.

Nx `24.1.1`, the acceptance baseline, scaffolds Angular ~22 with zoneless as the default. Signal Forms, `resource`, `rxResource` and `httpResource` are stable in Angular 22.

## Decisions

| Topic | Decision |
| --- | --- |
| Success | Stop architectural invention. Canonical cards beat longer prose. |
| Approach | `SKILL.md` routes. `architecture.md` keeps layout and cross-cutting runtime rules. Each artifact card is a sibling reference, loaded only when that artifact is in scope. |
| Angular baseline | Angular 22 or later, matching the Angular line Nx 24 scaffolds. Inspect `@angular/core` in the consumer workspace. |
| Older Angular | If `@angular/core` is below 22 and this change would create or extend Angular UI, pause and require an upgrade to Angular 22 before that UI work. Do not apply a compatibility subset. |
| Forms | Always Signal Forms from `@angular/forms/signals`. When a change modifies an existing Reactive or template-driven form, convert only that form. Untouched forms stay. Template-driven forms are forbidden for new work. |
| State | The module facade with Angular Signals is the application state API. Do not introduce NgRx, NGXS, Akita, Elf or another store. Reuse a store only when that module already uses it. Do not add the store to a module that does not already use it. |
| HTTP path | page → facade → query/command → repository → HTTP adapter → generated client. Pages, facades and use cases never call `httpResource`, `HttpClient` or a generated client. |
| `httpResource` | Optional inside the HTTP adapter for reads only, and only when the adapter still uses the generated client's `basePath`, credentials and interceptors. Public repository methods still return `Promise`. Resource types stay inside the adapter. If wrapping the generated client is impractical, call the generated client and convert with `firstValueFrom`. Do not use `httpResource` for commands (`POST`/`PUT`/`PATCH`/`DELETE`). |
| Card shape | Each card states `Read when`, rules, allowed and forbidden dependencies, one canonical TypeScript or template snippet, and one anti-example. Snippets use placeholder names (`Customer`, `create-customer`), not a second sample product. |
| Testing | Extend `references/testing.md`. Do not split a second testing tree. |
| Docs templates | Leave `references/documentation/` unchanged. |
| Other skills | Do not add cards to `backend-engineer`, `workspace-engineer` or `art-director` in this change. |
| Rule owner | `skills/frontend-engineer/`. Schema files point at the skill when Angular UI is in scope. |
| Revision | Bump `schema.yaml` `version` to `22`. Update `CHANGELOG.md` and the guidance test that asserts the version. |
| Commit | Do not commit unless the user asks. |

## Layout

```text
skills/frontend-engineer/
├── SKILL.md
└── references/
    ├── architecture.md
    ├── domain.md
    ├── application.md
    ├── infrastructure.md
    ├── state.md
    ├── ui.md
    ├── testing.md
    └── documentation/
        ├── app-technical.md
        ├── app-engineering.md
        └── app-product.md
```

`SKILL.md` lists every card with its read trigger. It does not paste snippets.

## `SKILL.md`

Keep the current hard rules, then add:

- Inspect `@angular/core`. Below Angular 22, pause Angular UI work and require the upgrade.
- New and touched forms use Signal Forms.
- Application state goes through the module facade unless that module already uses another store.
- Load only the cards this change needs.

`When to read references` becomes:

| Read when | Card |
| --- | --- |
| App layout, i18n, credentialed HTTP or proxy | [references/architecture.md](references/architecture.md) |
| Domain model, repository contract or module errors | [references/domain.md](references/domain.md) |
| Command or query | [references/application.md](references/application.md) |
| HTTP repository, mapper or generated-client adapter | [references/infrastructure.md](references/infrastructure.md) |
| Facade, Signals state or `provide-<module>.ts` | [references/state.md](references/state.md) |
| Page, module UI or form | [references/ui.md](references/ui.md) |
| Frontend tests | [references/testing.md](references/testing.md) |
| App docs pages | the matching template under [references/documentation/](references/documentation/) |

A change that adds a create-customer flow reads `architecture.md` once if layout or providers are new, then `domain.md`, `application.md`, `infrastructure.md`, `state.md`, `ui.md` and `testing.md` as those artifacts appear. It does not open unused cards.

## `architecture.md`

Keep:

- The `apps/<app-name>/src/app/` tree, including `pages/<page>/` outside modules and `provide-<module>.ts`
- Pages live at the application root
- `@angular/localize` setup, including Vitest `setupFiles`
- Credentialed HTTP with relative `basePath` and `withCredentials: true`
- Proxy HTML bypass with `proxy.conf.mjs`

Move domain, facade, provider, page, UI and form rules to the cards. Replace those sections with one-line pointers.

Add:

- New Angular apps stay zoneless when Nx scaffolds them that way. Do not add `zone.js` unless the workspace already requires it.
- Angular classes use `inject()`. Use-case classes keep constructor injection, matching `references/conventions/typescript.md`.
- Components are standalone. Use `input()` / `output()`. Use `@if` / `@for` / `@switch`. Do not add `*ngIf`, `*ngFor` or `@Input()` / `@Output()` decorators in new or touched templates and components.
- Declare `ChangeDetectionStrategy.OnPush` explicitly.

## Data flow

```text
page / form
  → module facade action
    → command.exec or query.exec
      → repository contract
        → HTTP adapter
          → generated client
```

| Layer | May depend on | Must not depend on |
| --- | --- | --- |
| `domain/` | TypeScript, `Result` | Angular, RxJS, HTTP, DTOs, forms |
| `application/` | domain contracts, `Result` | Angular, RxJS, HTTP, UI, facade |
| HTTP adapter | generated client, mapper, Angular HTTP / optional `httpResource` | pages, facade state |
| Facade | use cases | repositories, generated clients, `httpResource` |
| Page | facade, `packages/frontend/ui`, module `index.ts` | use cases, repositories, generated clients |
| Module UI | `input()` / `output()`, primitives | facade, use cases, HTTP |

Queries and commands stay the only application entry. `httpResource` never becomes a shortcut around that chain.

## Cards

Each new card uses this shape:

1. Title
2. `Read when …`
3. Rules
4. Allowed / forbidden dependencies
5. Canonical snippet
6. Anti-example

### `domain.md`

- Keep `domain/` flat.
- Immutable interfaces and types, abstract repository class, typed errors.
- No Angular, RxJS or transport types.
- Canonical: `<entity>.repository.ts` abstract class whose methods return `Promise<Result<…>>`.
- Anti-example: repository that returns `Observable<CustomerDto>` or imports `@angular/core`.

### `application.md`

- One folder and one file per use case, matching schema naming: `<command>.cmd.ts`, `<query>.qry.ts`.
- `<UseCase>Input`, `<UseCase>Output`, `exec`, `Promise<Result<…>>`.
- Constructor-injected repository contracts.
- Canonical: `CreateCustomerCommand.exec`.
- Anti-example: `@Injectable()` command, `HttpClient` in the use case, or a page calling `exec` directly.

### `infrastructure.md`

- Only this layer imports generated clients. Never edit generated code.
- Explicit `toDomain` / `toDto` (or equivalent) mappers in both directions.
- Translate recognized HTTP failures to module errors. Unknown outages stay technical failures.
- Public adapter methods return `Promise` and hide Observables, `httpResource` and DTOs.
- Reads may use `firstValueFrom` on the generated client, or `httpResource` only under the decision table rules.
- Commands use the generated client. Do not use `httpResource` for mutations.
- Canonical: `<entity>.http-repository.ts` plus `<entity>.mapper.ts`.
- Anti-example: facade or page importing the generated client; adapter returning a DTO; `httpResource` created in the page.

### `state.md`

- One injectable facade per module.
- Facade calls use cases, never repositories.
- Writable signals stay private. Expose `asReadonly()` and `computed()`.
- Intent-based actions set loading, success, empty and error view state.
- `provide-<module>.ts` binds the repository contract, builds plain use cases with `useFactory` and `deps`, and scopes the facade to the module. No `NgModule`.
- Register each `provide-<module>.ts` once per injector tree.
- Canonical: `<module>.facade.ts` and `provide-<module>.ts`.
- Anti-example: public writable `signal()`, facade injecting the HTTP repository, NgRx store added to a module that did not already have one.

### `ui.md`

- Pages own routes, navigation, presentation validation and forms.
- Pages consume facade state and call facade actions.
- Compose module UI and `packages/frontend/ui` primitives. Consult `art-director` and `frontend-design`.
- Module UI stays under `modules/<module>/infrastructure/ui/`, standalone, `OnPush`, `input()` / `output()`, no business or data dependencies.
- Forms: writable signal model, `form()` from `@angular/forms/signals`, schema validators (`required`, `email`, and the rest as needed), `[formField]`, `FormField` in `imports`, submit through `submit()` or an equivalent page handler that calls a facade action. Presentation validation stays on the page. Business rules stay in the use case or domain.
- Convert only the form this change modifies.
- Canonical: page class + template fragment for one Signal Form that submits through the facade.
- Anti-example: `[(ngModel)]`, `FormGroup` in a new form, page calling `CreateCustomerCommand`, hardcoded user-facing strings.

## Errors

Keep `references/conventions/error-handling.md` as the shared owner.

- Adapter: recognized HTTP failures → typed module errors.
- Use case: `Result` with those errors.
- Facade: `Result` failure → error view state. Do not present an unknown outage as a business rejection.
- Page: render facade error state with an `Alert` primitive when that primitive exists. Do not map HTTP status codes in the page.

## Testing

Keep the current Vitest facade states, Angular Testing Library interaction checks, Playwright against real API + PostgreSQL, Playwright `.mts` correctives and generated-client regeneration.

Add:

- Facade tests cover Signal Form submit → facade action → loading/success/error when the change adds a form.
- Page tests cover invalid Signal Form feedback, disabled submit while pending, and the facade action on valid submit.
- Testing Library still observes user interaction, semantics and keyboard use.
- Do not assert private signals or form internals.

## Schema, README and tests

Point Angular UI planning at the Angular 22 pause and the new cards. Do not copy card snippets into the schema.

Update at least:

- `openspec/schemas/nx-clean-architecture/schema.yaml` (`version: 22`, and the design/apply sentences that already name `frontend-engineer` when Angular UI is in scope)
- `openspec/schemas/nx-clean-architecture/README.md` frontend stack line, plus troubleshooting rows for Angular below 22 and for a form that is not Signal Forms
- `openspec/schemas/nx-clean-architecture/references/change-types/bootstrap.md` and `feature.md` so Angular application work consults `frontend-engineer` for the Angular 22 baseline, Signal Forms and artifact cards
- `openspec/schemas/nx-clean-architecture/references/README.md` frontend row, so it names the artifact cards
- `presets/nx-clean-architecture.yaml` and `examples/config.yaml` stack text, so consumer context names Angular 22
- `CHANGELOG.md`
- `tests/guidance.test.mjs`

`schemas/nx-clean-architecture` is a symlink to `openspec/schemas/nx-clean-architecture/` and stays aligned.

`tests/guidance.test.mjs` currently reads `references/architecture.md` for layout, `provide-<module>.ts`, `withCredentials`, `text/html` and `@angular/localize`. Keep those strings on `architecture.md`. Add assertions that:

- `SKILL.md` routes to `domain.md`, `application.md`, `infrastructure.md`, `state.md` and `ui.md`
- each new card file exists
- `ui.md` requires Signal Forms and `@angular/forms/signals`
- `state.md` forbids a new store when the module does not already use one
- `infrastructure.md` keeps generated-client imports in the adapter and keeps `httpResource` out of pages and facades
- `SKILL.md` or `architecture.md` requires Angular 22 and a pause below that baseline
- schema `version` is `22`

`install.sh` already copies `skills/frontend-engineer/` as a directory. New card files ship with that copy. `tests/install.test.mjs` keeps asserting that `.agents/skills/frontend-engineer/SKILL.md` exists.

Update `tests/acceptance.md` AC-002 so creating the Angular customer portal requires Angular 22, Signal Forms for new forms, and the module facade rather than a new store.

Do not modify NEXUS, `bin/check-change.mjs`, `bin/archive-change.mjs` or documentation templates.

## Out of scope

- Rewriting `backend-engineer` with the same card treatment
- Migrating every form in an app when one form is touched
- NgRx SignalStore as an allowed default
- `httpResource` in pages or facades
- Compatibility guidance for Angular 21 and earlier
- Changing Zensical templates, design-system catalog rules or Playwright harness rules except where tests must keep passing

## Files

Create:

- `skills/frontend-engineer/references/domain.md`
- `skills/frontend-engineer/references/application.md`
- `skills/frontend-engineer/references/infrastructure.md`
- `skills/frontend-engineer/references/state.md`
- `skills/frontend-engineer/references/ui.md`

Modify:

- `skills/frontend-engineer/SKILL.md`
- `skills/frontend-engineer/references/architecture.md`
- `skills/frontend-engineer/references/testing.md`
- `openspec/schemas/nx-clean-architecture/schema.yaml`
- `openspec/schemas/nx-clean-architecture/README.md`
- `openspec/schemas/nx-clean-architecture/references/change-types/bootstrap.md`
- `openspec/schemas/nx-clean-architecture/references/change-types/feature.md`
- `openspec/schemas/nx-clean-architecture/references/README.md`
- `CHANGELOG.md`
- `tests/guidance.test.mjs`
- `tests/acceptance.md`
- `presets/nx-clean-architecture.yaml`
- `examples/config.yaml`
