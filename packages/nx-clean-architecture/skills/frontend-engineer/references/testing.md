# Angular verification

Read when this change touches a frontend application. Catalog and Storybook checks belong to `art-director`.

## Unit and facade

- Use the runner configured on the Angular project's Nx `test` target. Do not add a second runner or migrate an existing project without approved scope. New apps use the runner scaffolded by this workspace. Keep integration and e2e specs out of unit selection.
- Verify each facade action exposes the right loading, success, empty and error states. Exercise transport mapping and recognized HTTP failures separately. Initialize `@angular/localize` in Vitest `setupFiles` when the app uses `$localize`.

## Testing Library

- Angular Testing Library: observe inputs and emitted events through user interaction. Check semantics, keyboard navigation, form feedback, route parameters and page integration with the facade.

## Signal Forms

- When this change adds or converts a form, page tests cover invalid Signal Form feedback, disabled submit while pending, and the facade action on valid submit.
- Facade tests cover Signal Form submit → facade action → loading, success and error.
- Do not assert private signals or form internals.

## Playwright

- Playwright: run positive and negative critical paths against the real frontend and backend using isolated, reproducible data. Start the NestJS API with `DATABASE_URL` and real PostgreSQL (Testcontainers or an equivalent isolated instance). Confirm both visible feedback and lasting effects after reload. An in-memory backend does not prove e2e persistence.

## Playwright correctives

- If a generated `playwright.config` file fails to load, repair that config before treating e2e as passed. Keep the project's Playwright runner.
- Prefer a plain Playwright config over `@nx/playwright` preset imports in `.mts` files. Loading `@nx/devkit` through Playwright's ESM path for `.mts` often fails with CJS interop errors. Point `webServer` (or a custom harness) at the API, PostgreSQL and the Angular serve command with an e2e proxy, for example `pnpm nx serve <app> --port=4300 --proxyConfig=apps/<app>/proxy.e2e.conf.mjs`. Use free ports when 3000/4200 are occupied. Prefer `workers: 1` when shared session cookies make parallel e2e flaky.

## Generated clients

For client changes, regenerate from the NestJS OpenAPI document, compare output and typecheck all affected consumers.
