# Angular applications

Keep domains inside the app. This tree shows placement, not mandatory empty scaffolding. Colocated tests are omitted.

```text
apps/<app-name>/src/app/
├── app.config.ts
├── app.routes.ts
├── app.component.ts
└── domains/<domain>/
    ├── index.ts
    ├── provide-<domain>.ts
    ├── domain/
    │   ├── <entity>.model.ts
    │   ├── <entity>.repository.ts
    │   └── <domain>.errors.ts
    ├── application/
    │   ├── <command>/<command>.cmd.ts
    │   └── <query>/<query>.qry.ts
    ├── infrastructure/
    │   ├── http/
    │   │   ├── <entity>.http-repository.ts
    │   │   └── <entity>.mapper.ts
    │   ├── state/<domain>.facade.ts
    │   └── ui/<component>/
    │       ├── <component>.component.ts
    │       ├── <component>.component.html
    │       └── <component>.component.scss
    └── pages/<page>/
        ├── <page>.page.ts
        ├── <page>.page.html
        ├── <page>.page.scss
        └── <page>.routes.ts
```

- Keep `domain/` flat. Define immutable interfaces and types, abstract repository classes with abstract methods and typed errors. No Angular, RxJS or transport types.
- Follow the [use-case contract](../conventions/typescript.md). Only HTTP repository adapters access remote data, via generated clients. Map DTOs explicitly in both directions.
- One injectable facade per domain invokes use cases, not repositories. Keep writable Angular Signals private. Expose `asReadonly()`, `computed()` and intent-based actions for loading, success, empty and error states. Keep any RxJS in outer layers.
- Pages own routes, navigation, presentation validation and forms. Consume facade state and delegate events; never call use cases directly.
- Standalone `OnPush` UI receives `input()` and emits `output()`. Allow local visual state only. Support semantic HTML and keyboard navigation. No business, facade or data dependencies. Domain UI uses `packages/frontend/ui`. Do not duplicate design-system components in the application.
- `provide-<domain>.ts` exports standalone provider configuration. Do not create an Angular `NgModule` for the domain. Bind repository contracts, build plain use cases via `useFactory` and `deps`, and scope the facade to the domain. Register those providers from the page route or `app.config.ts`.
