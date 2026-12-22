# Angular applications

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

## Domain and use cases

- Keep `domain/` flat. Define immutable interfaces and types, abstract repository classes with abstract methods and typed errors. No Angular, RxJS or transport types.
- Follow the [use-case contract](../conventions/typescript.md). Only HTTP repository adapters access remote data, via generated clients. Map DTOs explicitly in both directions.

## Facade and state

- One injectable facade per module invokes use cases, not repositories. Keep writable Angular Signals private. Expose `asReadonly()`, `computed()` and intent-based actions for loading, success, empty and error states. Keep any RxJS in outer layers.

## Providers

- Register each `provide-<module>.ts` once for a given injector tree. Do not re-provide the same module from both `app.config.ts` and lazy routes when the shell and pages must share one facade instance. Duplicate providers create separate facades and break session or shared UI state.
- `provide-<module>.ts` exports standalone provider configuration. Do not create an Angular `NgModule` for the module. Bind repository contracts, build plain use cases via `useFactory` and `deps`, and scope the facade to the module. Register those providers from the page route or `app.config.ts`.
- Register `provide-<module>.ts` from the page route or `app.config.ts`.

## Pages and UI

- Pages own routes, navigation, presentation validation and forms. Consume facade state and delegate events; never call use cases directly. Register `provide-<module>.ts` from the page route or `app.config.ts`. Compose module UI and `packages/frontend/ui` primitives. Do not import another module's internals.
- Standalone `OnPush` UI receives `input()` and emits `output()`. Allow local visual state only. Support semantic HTML and keyboard navigation. No business, facade or data dependencies. Module UI lives under `modules/<module>/infrastructure/ui/` and uses primitive components from `packages/frontend/ui`. `packages/frontend/ui` includes at least the minimum catalog from [design-system.md](design-system.md). Do not put product screens, forms or boards in `packages/frontend/ui`. Do not duplicate design-system primitives in the application.

## i18n

- Internationalize user-facing text with `@angular/localize`. Add `@angular/localize` at the workspace root when the app uses it. Register `@angular/localize/init` in the application build polyfills. For Vitest, initialize localize in `setupFiles` because the Angular unit-test executor does not accept a `polyfills` option. Mark templates with `i18n` and TypeScript strings with `$localize`. Do not hardcode user-facing copy as the localization strategy.

## Credentialed HTTP

- Cookie or session auth through a generated client needs credentialed HTTP: provide the client with a relative `basePath` when the app is proxied, and send cookies with `withCredentials: true` via an interceptor or request wrapper. Do not assume the generated client sends credentials by default.

## Proxy

- Dev and e2e proxies must not swallow SPA navigations. Prefer `proxy.conf.mjs`. When API path prefixes overlap app routes (`/dashboard`, `/projects`, and similar), bypass the proxy for requests whose `Accept` includes `text/html` and return `/index.html`. Keep a separate e2e proxy target when the API port differs from local defaults.
