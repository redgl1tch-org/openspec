# Minimum UI primitive catalog

Date: 2026-12-22
Status: approved
Schema: `nx-clean-architecture` revision `10` → `11`

## Goal

Teach `nx-clean-architecture` that `packages/frontend/ui` is incomplete until a minimum catalog of Angular primitives exists and meets the current UI bar. Creating the Nx library and Storybook is not enough. Do not scaffold a consumer workspace in this repository.

## Why

The schema requires `packages/frontend/design-system` and `packages/frontend/ui` before Angular UI, and it limits `ui` to primitives such as buttons, links, cards and inputs. Those names are examples. The Nx library generator can leave an empty or placeholder library, and `AC-002` only checks that `ui` contains primitive components. An agent can finish a first Angular app without Button, Input or the other primitives the application is supposed to import.

## Decisions

| Topic | Decision |
| --- | --- |
| Catalog | Nine primitives: Button, Link, Card, Input, Textarea, Select, Checkbox, Radio, Alert. |
| Names | Canonical English PascalCase component names. Files use kebab-case with the `.component.ts` suffix from [frontend.md](../../../openspec/schemas/nx-clean-architecture/references/architecture/frontend.md), for example `button.component.ts`. |
| Look | The `design-system` skill decides tokens, visual variants and component specs. This catalog decides which primitives must exist. |
| Completeness | Each primitive is standalone `OnPush`, uses design-system tokens with no hardcoded hex, documents states in Storybook, has an interaction and keyboard test, and targets WCAG 2.2 AA. |
| When | Create the catalog when `packages/frontend/ui` is first created. If the library already exists and any catalog primitive is missing or is a stub, the current Angular UI change fills the gap before application screens. |
| Reuse | Reuse a catalog primitive that already meets the bar. Do not regenerate tokens without explicit authorization. |
| Growth | After the minimum catalog exists, a later Angular UI change may add another primitive such as Dialog or Tabs to `packages/frontend/ui` with the same bar, when that change consumes it. |
| Product UI | Screens, product forms and boards stay in `modules/<module>/infrastructure/ui/` and pages. Applications import primitives from `packages/frontend/ui` and do not duplicate them locally. |
| Backend-only | A backend-only change does not create these libraries or fill the catalog. |
| Generator leftover | The default component emitted by the Nx library generator does not satisfy the catalog. Remove or replace it unless it is one of the nine primitives and meets the bar. |
| Rule owner | `references/architecture/design-system.md`. Other files point at that rule or add the matching plan, test or acceptance step. |
| Copies | Edit `openspec/schemas/nx-clean-architecture/`. `schemas/nx-clean-architecture` is a symlink to that folder and stays aligned. |
| Commit | Do not commit unless the user asks. |

## Catalog

| Primitive | Role |
| --- | --- |
| Button | Action |
| Link | Navigation |
| Card | Content surface |
| Input | Single-line text |
| Textarea | Multiline text |
| Select | Choice from a list. The `design-system` skill decides native `select` versus a custom listbox. |
| Checkbox | Boolean |
| Radio | Exclusive choice. The primitive includes the grouping needed for one selection among options. |
| Alert | Status feedback |

Each primitive consumes only tokens from `packages/frontend/design-system`. It does not export business models, product screens, product forms or boards.

## Order

When a change creates an Angular application or extends one with new UI:

1. Decide the design system with the `design-system` skill and create or reuse `packages/frontend/design-system`.
2. Create or reuse `packages/frontend/ui` and make the nine primitives complete.
3. Only then create or extend application UI.

If a required skill is missing, report the install command and pause. Do not invent tokens or primitives to satisfy the catalog.

## Schema surface

Keep the catalog, completeness bar, backfill rule and growth rule in `design-system.md`. Other files use a short pointer. Do not copy the nine-name table into `schema.yaml`, change-type guides, `packages.md` or `frontend.md`.

Update:

- `references/architecture/design-system.md`: owner. Add `## Minimum primitives` with the catalog, completeness bar, backfill and growth rules. Keep the existing library order, skills and Storybook correctives.
- `schema.yaml`: bump `version` from `10` to `11`. In impact, design, tasks and apply, when Angular UI is in scope, require the minimum catalog from `design-system.md` and keep application UI after that catalog.
- `references/change-types/bootstrap.md` and `references/change-types/feature.md`: creating or extending Angular UI completes the minimum catalog in `design-system.md` before application UI.
- `references/architecture/packages.md` and `references/architecture/frontend.md`: `packages/frontend/ui` includes at least the minimum catalog from `design-system.md`. Product screens stay out of that library.
- `references/testing/frontend.md` and `references/testing/quality-gates.md`: when a change creates or extends Angular UI, confirm the nine primitives exist, stories render, tokens are used, and a missing catalog primitive is not PASSED.
- `templates/design.md`: the Design System section records the reused or completed minimum catalog.
- Schema `README.md`, `examples/config.yaml` and `presets/nx-clean-architecture.yaml`: one sentence that `packages/frontend/ui` includes the minimum primitive catalog from `design-system.md`.
- `tests/acceptance.md`: `AC-002` requires the nine primitives, visible Storybook stories and interaction tests, and still rejects product screens in `packages/frontend/ui`.
- `CHANGELOG.md`: record revision `11`.
- `tests/guidance.test.mjs`: require the catalog names and completeness bar in `design-system.md`, and `version: 11`.
- `tests/acceptance-procedure.test.mjs`: require `acceptance.md` to name the nine catalog primitives in `AC-002`.

Leave Nx recipes in `monorepo.md`. Leave Storybook emit correctives in `design-system.md`. Leave the eight-artifact graph, approval gates, checker and archive wrapper unchanged. Do not add a script that lists missing primitives.

## Verification

A change that creates or extends Angular UI is incomplete until `packages/frontend/ui` contains the nine primitives and each one meets the completeness bar.

Consumer verification:

| Check | Expected |
| --- | --- |
| Catalog present | Button, Link, Card, Input, Textarea, Select, Checkbox, Radio and Alert exist in `packages/frontend/ui`. |
| Stories | Each primitive has Storybook states that render in the preview iframe. |
| Interaction | Each primitive has an interaction and keyboard test. |
| Tokens | Primitives and application UI use design-system tokens, not hardcoded hex. |
| Boundary | `packages/frontend/ui` contains no product screens, product forms or boards. |
| Backend-only | No design-system libraries and no catalog work. |

Guidance tests in this repository assert that the schema files name the catalog and the acceptance check. Run `node --test` and `openspec schema validate nx-clean-architecture`.

## Out of scope

- Visual variants, token values and pixel specs
- A maximum catalog or a freeze on later primitives
- Composing extra primitives only inside the application
- An automated checker script for missing primitives
- Changing `design-system` or `ui-ux-pro-max` skill contents
- Scaffolding Angular libraries in this repository
- Updating `references/architecture/docs.md` or `REFERENCES_REPORT.md`
- Changing `bin/check-change.mjs` or `bin/archive-change.mjs`
- Re-running AC-001 through AC-010
- Tagging, publishing or deploying

## Success

- A consumer change that creates the first Angular application cannot treat a generated empty `packages/frontend/ui` as done.
- A workspace whose `ui` library is missing catalog primitives fills them in the next Angular UI change before application screens.
- A backend-only change still does not create or fill these libraries.
- Later Angular UI changes may add primitives beyond the nine when those primitives are consumed.
- `design-system.md` owns the catalog. Pointers elsewhere stay short.
- `schemas/nx-clean-architecture` remains a symlink to `openspec/schemas/nx-clean-architecture/`.
- `node --test` and `openspec schema validate nx-clean-architecture` pass.

## Review checklist

- [ ] Catalog is Button, Link, Card, Input, Textarea, Select, Checkbox, Radio, Alert
- [ ] Completeness bar is OnPush, tokens, Storybook, interaction and keyboard tests, WCAG 2.2 AA
- [ ] First creation and incomplete existing libraries both fill the catalog
- [ ] Later changes may add consumed primitives beyond the minimum
- [ ] `design-system.md` owns the catalog
- [ ] `AC-002` checks the nine primitives
- [ ] Schema revision becomes `11`
