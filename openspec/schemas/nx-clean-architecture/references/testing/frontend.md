# Angular verification

## Unit and facade

- Vitest: verify each facade action exposes the right loading, success, empty and error states. Exercise transport mapping and recognized HTTP failures separately. Initialize `@angular/localize` in Vitest `setupFiles` when the app uses `$localize`.

## Testing Library

- Angular Testing Library: observe inputs and emitted events through user interaction. Check semantics, keyboard navigation, form feedback, route parameters and page integration with the facade.

## Storybook

- Storybook: document reusable primitive component states and test interactions in `packages/frontend/ui`. When this change creates or extends Angular UI, confirm the minimum catalog from [design-system.md](../architecture/design-system.md) exists: each named primitive, Storybook states that render in the preview iframe, an interaction and keyboard test, and design-system tokens rather than hardcoded hex. A missing catalog primitive is not PASSED. Product screens stay in the application, not in `packages/frontend/ui`. Confirm stories render in the preview iframe, not only that `index.json` lists them. Follow [design-system.md](../architecture/design-system.md) for Storybook emit rules.

## Playwright

- Playwright: run positive and negative critical paths against the real frontend and backend using isolated, reproducible data. Start the NestJS API with `DATABASE_URL` and real PostgreSQL (Testcontainers or an equivalent isolated instance). Confirm both visible feedback and lasting effects after reload. An in-memory backend does not prove e2e persistence.

## Playwright correctives

- If a generated `playwright.config` file fails to load, repair that config before treating e2e as passed. Keep the project's Playwright runner. Do not skip the suite because the generated file cannot start.
- Prefer a plain Playwright config over `@nx/playwright` preset imports in `.mts` files. Loading `@nx/devkit` through Playwright's ESM path for `.mts` often fails with CJS interop errors. Point `webServer` (or a custom harness) at the API, PostgreSQL and the Angular serve command with an e2e proxy, for example `pnpm nx serve <app> --port=4300 --proxyConfig=apps/<app>/proxy.e2e.conf.mjs`. Use free ports when 3000/4200 are occupied. Prefer `workers: 1` when shared session cookies make parallel e2e flaky.

## Generated clients

For client changes, regenerate from the NestJS OpenAPI document, compare output and typecheck all affected consumers.
