# Design-system verification

Read when this change creates or extends Angular UI, `packages/frontend/ui`, or Storybook.

## Catalog

When this change creates or extends Angular UI, confirm the minimum catalog from [design-system.md](design-system.md) exists: each named primitive, Storybook states that render in the preview iframe, an interaction and keyboard test, and design-system tokens rather than hardcoded hex. A missing catalog primitive is not PASSED. Product screens stay in the application.

## Storybook

- Storybook: document reusable primitive component states and test interactions in `packages/frontend/ui`. Confirm stories render in the preview iframe, not only that `index.json` lists them.
- Confirm peer declarations and that Storybook/build-storybook succeed with stories rendering.
- Point Storybook `tsconfig` `outDir` outside `src`. Do not use `noEmit: true`. Follow [design-system.md](design-system.md).
