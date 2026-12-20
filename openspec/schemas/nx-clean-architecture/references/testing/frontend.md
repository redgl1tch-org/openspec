# Angular verification

- Vitest: verify each facade action exposes the right loading, success, empty and error states. Exercise transport mapping and recognized HTTP failures separately.
- Angular Testing Library: observe inputs and emitted events through user interaction. Check semantics, keyboard navigation, form feedback, route parameters and page integration with the facade.
- Storybook: document reusable component states and test interactions in `packages/frontend/ui`. Check that application and library UI use design-system tokens rather than hardcoded values.
- Playwright: run positive and negative critical paths against the real frontend and backend using isolated, reproducible data. Confirm both visible feedback and lasting effects after reload.

For client changes, regenerate from the NestJS OpenAPI document, compare output and typecheck all affected consumers.
