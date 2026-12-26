# Angular applications

Read when this change creates or extends an Angular application, page, module UI or generated-client HTTP. Consult `art-director` for the design-system catalog. Shared TypeScript rules live in the installed schema at `references/conventions/typescript.md`. Load [domain.md](domain.md), [application.md](application.md), [infrastructure.md](infrastructure.md), [state.md](state.md) and [ui.md](ui.md) only when those artifacts are in scope.

## Baseline

- Require Angular 22 or later. Inspect `@angular/core`. Below Angular 22, pause Angular UI work and require the upgrade.
- For Angular apps that import path-mapped workspace packages, use a plain `tsc -p <tsconfig.typecheck.json> --noEmit` typecheck target. Do not treat `@nx/js:typescript-sync` project references to non-composite frontend libraries as a complete typecheck setup. Keep the typecheck config free of those references and set `rootDir` wide enough for mapped sources. Avoid `declarationMap` without `declaration`.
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
- A new app from the angular-application generator already has `proxy.conf.mjs`.
- A new app from the angular-application generator already has `@angular/localize`, the `@angular/localize/init` polyfill and Vitest `setupFiles`. An older app still needs that wiring by hand.

## Scaffolding

Use only these commands. Pass `--app=<app>` and `--no-interactive`. If the artifact already exists, reuse it.

| Generator | Artifact | Required args | Optional args |
| --- | --- | --- | --- |
| `angular-module` | Module folder + `<module>` | `<module> --app=<app>` | — |
| `angular-page` | Page folder + component | `<page> --app=<app>` | — |
| `angular-errors` | `<module>.errors.ts` | `--module=<module> --app=<app>` | — |
| `angular-model` | `<entity>.model.ts` | `<entity> --module=<module> --app=<app>` | — |
| `angular-repository` | `<entity>.repository.ts` (interface) | `<entity> --module=<module> --app=<app>` | — |
| `angular-command` | `<use-case>.command.ts` | `<use-case> --module=<module> --app=<app>` | `--repository=<entity>` |
| `angular-query` | `<use-case>.query.ts` | `<use-case> --module=<module> --app=<app>` | `--repository=<entity>` |
| `angular-mapper` | `<entity>.mapper.ts` | `<entity> --module=<module> --app=<app>` | — |
| `angular-http-repository` | `<entity>.http-repository.ts` | `<entity> --module=<module> --app=<app>` | `--client=<service>` |
| `angular-facade` | `<module>.facade.ts` | `--module=<module> --app=<app>` | — |
| `angular-ui-component` | `<component>` UI component | `<component> --module=<module> --app=<app>` | — |
| `angular-environment` | `environment.ts` / `environment.prod.ts` | `--app=<app>` | `--apiUrl=<url>` |

For Angular environment configuration, use `angular-environment`:

```bash
pnpm nx g @nx-clean-architecture/plugin:angular-environment --app=portal --no-interactive
```

It creates `environment.ts` and `environment.prod.ts` with the API base URL. Pass `--apiUrl=<url>` to override the default `http://localhost:3000`.

For a complete vertical slice, use `angular-feature`:

```bash
pnpm nx g @nx-clean-architecture/plugin:angular-feature \
  --app=portal --module=customers --entity=customer \
  --useCase=create-customer --kind=command --no-interactive
```

It creates or reuses the module, then generates errors, model, repository, use case and facade. `--repository` defaults to `--entity`. Add `--client=<client>` for an HTTP mapper/repository adapter, or `--page=<page>` for a routed page; a page also requires the UI and design-system libraries.

All commands run as `pnpm nx g @nx-clean-architecture/plugin:<generator> ... --no-interactive`.
