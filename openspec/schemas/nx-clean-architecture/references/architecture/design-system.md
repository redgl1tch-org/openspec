# Design system

A workspace has one decided design system before any Angular application is created or extended with new UI. The source of truth is two Nx libraries, not a per-change OpenSpec artifact.

- `packages/frontend/design-system/`: primitive, semantic and component tokens, CSS variables, and component specifications. Decide and materialize it with the `design-system` skill. Install with `npx skills add https://github.com/nextlevelbuilder/ui-ux-pro-max-skill --skill design-system --copy`.
- `packages/frontend/ui/`: Angular primitive component library that consumes only those tokens. Components are primitives such as buttons, links, cards and inputs. Do not put product screens, forms or boards in this library, and do not export business models from it. Follow the [Angular UI rules](frontend.md), target WCAG 2.2 AA and provide Storybook documentation and interaction tests.

Inspect the workspace first. Reuse both libraries when they exist. Do not regenerate tokens without explicit authorization. If either library is missing, create it in this order, including inside the same change:

1. Decide the design system with the `design-system` skill and create `packages/frontend/design-system`.
2. Create `packages/frontend/ui` consuming that library.
3. Only then create or extend the Angular application.

A backend-only change does not create these libraries. A change that creates the first Angular application includes both libraries, in that order. Angular applications import `packages/frontend/ui` primitives. Product UI lives in `modules/<module>/infrastructure/ui/` and is composed by pages under `apps/<app-name>/src/app/pages/`. Do not copy tokens into an app or duplicate design-system primitives locally. Components use token variables; do not hardcode raw hex values.

Frontend tasks that change interface, layout, accessibility or interaction use the `ui-ux-pro-max` skill with `--stack angular`. Install with `npx skills add https://github.com/nextlevelbuilder/ui-ux-pro-max-skill --skill ui-ux-pro-max --copy`. Read the decided design system first. Do not replace it with a new system.

If a required skill is missing, report the install command and pause. Do not invent tokens or UI.
