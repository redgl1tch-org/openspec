# Design system

Read when a change creates an Angular application or extends one with new UI, or when scaffolding `packages/frontend/ui`.

## Workspace rule

A workspace has one decided design system before any Angular application is created or extended with new UI. Inspect the workspace first. Reuse both libraries when they exist. Do not regenerate tokens without explicit authorization. A backend-only change does not create these libraries.

## Libraries

- `packages/frontend/design-system/`: primitive, semantic and component tokens, CSS variables, and component specifications. Decide and materialize it with the `design-system` skill. Install with `npx skills add https://github.com/nextlevelbuilder/ui-ux-pro-max-skill --skill design-system --copy`.
- `packages/frontend/ui/`: Angular primitive component library that consumes only those tokens. It includes at least the minimum primitives below. Do not put product screens, forms or boards in this library, and do not export business models from it. Follow [frontend.md](frontend.md), target WCAG 2.2 AA and provide Storybook documentation and interaction tests.

## Order

1. Decide the design system with the `design-system` skill and create `packages/frontend/design-system`.
2. Create `packages/frontend/ui` consuming that library and complete the minimum primitives.
3. Only then create or extend the Angular application.

## Minimum primitives

When a change creates an Angular application or extends one with new UI, `packages/frontend/ui` includes these primitives. Creating the Nx library and Storybook is not enough.

| Primitive | Role | File |
| --- | --- | --- |
| Button | Action | `button.component.ts` |
| Link | Navigation | `link.component.ts` |
| Card | Content surface | `card.component.ts` |
| Input | Single-line text | `input.component.ts` |
| Textarea | Multiline text | `textarea.component.ts` |
| Select | Choice from a list | `select.component.ts` |
| Checkbox | Boolean | `checkbox.component.ts` |
| Radio | Exclusive choice | `radio.component.ts` |
| Alert | Status feedback | `alert.component.ts` |

Canonical component names are English PascalCase. Select is a choice from a list; the `design-system` skill decides native `select` versus a custom listbox. Radio is exclusive choice and includes the grouping needed for one selection among options. This catalog decides which primitives must exist. The skill decides tokens, visual variants and component specs.

Each primitive is standalone `OnPush`, uses design-system tokens with no hardcoded hex, documents states in Storybook, has an interaction and keyboard test, and targets WCAG 2.2 AA.

Create the catalog when `packages/frontend/ui` is first created. If the library already exists and any catalog primitive is missing or is a stub, the current Angular UI change fills the gap before application screens. Reuse a catalog primitive that already meets the bar.

The default component emitted by the Nx library generator does not satisfy the catalog. Remove or replace it unless it is one of the nine primitives and meets the bar.

After the minimum catalog exists, a later Angular UI change may add another primitive such as Dialog or Tabs to `packages/frontend/ui` with the same bar, when that change consumes it.

## Use in apps

Angular applications import `packages/frontend/ui` primitives. Product UI lives in `modules/<module>/infrastructure/ui/` and is composed by pages under `apps/<app-name>/src/app/pages/`. Do not copy tokens into an app or duplicate design-system primitives locally.

## Skills

Frontend tasks that change interface, layout, accessibility or interaction use the `ui-ux-pro-max` skill with `--stack angular`. Install with `npx skills add https://github.com/nextlevelbuilder/ui-ux-pro-max-skill --skill ui-ux-pro-max --copy`. Read the decided design system first.

If a required skill is missing, report the install command and pause. Do not invent tokens, primitives or UI.

## Scaffold correctives

Scaffold `packages/frontend/ui` with the Nx library and Storybook recipes in [monorepo.md](monorepo.md). After generation:

- Declare peers the primitives actually import (`tslib`, and `@angular/router` when a primitive uses `RouterLink`).
- Configure Storybook with `--tsConfiguration=true`. Keep only `main.ts` / `preview.ts` under `.storybook`; delete emitted `main.js` / `preview.js` duplicates.
- Set Storybook `tsconfig` `outDir` outside `src` (for example `dist/out-tsc/ui-storybook`). Emitting `.stories.js` beside `.stories.ts` produces duplicate story IDs. Do not set `noEmit: true` on that tsconfig; Angular Storybook then ships empty story modules.
- Ignore stories and `.storybook` in ESLint dependency-checks, and ignore `@storybook/angular` as a library dependency noise source.
