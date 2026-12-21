# Angular verification

- Vitest: verify each facade action exposes the right loading, success, empty and error states. Exercise transport mapping and recognized HTTP failures separately.
- Angular Testing Library: observe inputs and emitted events through user interaction. Check semantics, keyboard navigation, form feedback, route parameters and page integration with the facade.
- Storybook: document reusable primitive component states and test interactions in `packages/frontend/ui`. Check that application and library UI use design-system tokens rather than hardcoded values. Product screens stay in the application, not in `packages/frontend/ui`.
- Playwright: run positive and negative critical paths against the real frontend and backend using isolated, reproducible data. Start the NestJS API with `DATABASE_URL` and real PostgreSQL. Confirm both visible feedback and lasting effects after reload. An in-memory backend does not prove e2e persistence.
- If a generated `playwright.config` file fails to load, repair that config before treating e2e as passed. Keep the project's Playwright runner. Do not skip the suite because the generated file cannot start.

For client changes, regenerate from the NestJS OpenAPI document, compare output and typecheck all affected consumers.
