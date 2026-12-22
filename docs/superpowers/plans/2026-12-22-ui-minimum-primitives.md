# Minimum UI primitive catalog Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Teach `nx-clean-architecture` that `packages/frontend/ui` is incomplete until Button, Link, Card, Input, Textarea, Select, Checkbox, Radio and Alert exist and meet the current UI bar.

**Architecture:** Put the catalog, completeness bar, backfill rule and growth rule in `references/architecture/design-system.md`. Point schema instructions, change-type guides, package and frontend rules, verification, acceptance, README and consumer context at that rule with short sentences. Bump schema revision `10` to `11`. Do not scaffold Angular libraries in this repository.

**Tech Stack:** OpenSpec schema YAML and Markdown references, Node.js `node --test`. Consumer workspaces use Angular, Nx, Storybook, the `design-system` skill and `ui-ux-pro-max`.

## Global Constraints

- Catalog primitives are Button, Link, Card, Input, Textarea, Select, Checkbox, Radio and Alert.
- Canonical names are English PascalCase. Files use kebab-case with the `.component.ts` suffix, for example `button.component.ts`.
- The `design-system` skill decides tokens, visual variants and component specs. This catalog decides which primitives must exist.
- Each primitive is standalone `OnPush`, uses design-system tokens with no hardcoded hex, documents states in Storybook, has an interaction and keyboard test, and targets WCAG 2.2 AA.
- Create the catalog when `packages/frontend/ui` is first created. If the library already exists and any catalog primitive is missing or is a stub, the current Angular UI change fills the gap before application screens.
- Reuse a catalog primitive that already meets the bar. Do not regenerate tokens without explicit authorization.
- After the minimum catalog exists, a later Angular UI change may add another primitive such as Dialog or Tabs to `packages/frontend/ui` with the same bar, when that change consumes it.
- Screens, product forms and boards stay in `modules/<module>/infrastructure/ui/` and pages. Applications import primitives from `packages/frontend/ui` and do not duplicate them locally.
- A backend-only change does not create these libraries or fill the catalog.
- The default component emitted by the Nx library generator does not satisfy the catalog. Remove or replace it unless it is one of the nine primitives and meets the bar.
- Select is a choice from a list. The `design-system` skill decides native `select` versus a custom listbox.
- Radio is exclusive choice and includes the grouping needed for one selection among options.
- `references/architecture/design-system.md` owns the catalog. Do not copy the nine-name table into `schema.yaml`, change-type guides, `packages.md` or `frontend.md`.
- Edit only `openspec/schemas/nx-clean-architecture/`. `schemas/nx-clean-architecture` is a symlink to that folder. Do not replace the symlink with a copy.
- Do not add a script that lists missing primitives.
- Do not change `bin/check-change.mjs`, `bin/archive-change.mjs`, `install.sh`, `references/architecture/docs.md` or `REFERENCES_REPORT.md`.
- Keep the eight-artifact graph, approval gates, checker and archive wrapper unchanged.
- Do not re-run AC-001 through AC-010.
- Do not tag, publish or deploy.
- Do not commit unless the user asks.
- Spec: `docs/superpowers/specs/2026-12-22-ui-minimum-primitives-design.md`.

## File map

Modify:
- `tests/guidance.test.mjs`
- `tests/acceptance-procedure.test.mjs`
- `openspec/schemas/nx-clean-architecture/references/architecture/design-system.md`
- `openspec/schemas/nx-clean-architecture/schema.yaml`
- `openspec/schemas/nx-clean-architecture/references/change-types/bootstrap.md`
- `openspec/schemas/nx-clean-architecture/references/change-types/feature.md`
- `openspec/schemas/nx-clean-architecture/references/architecture/packages.md`
- `openspec/schemas/nx-clean-architecture/references/architecture/frontend.md`
- `openspec/schemas/nx-clean-architecture/references/testing/frontend.md`
- `openspec/schemas/nx-clean-architecture/references/testing/quality-gates.md`
- `openspec/schemas/nx-clean-architecture/templates/design.md`
- `openspec/schemas/nx-clean-architecture/README.md`
- `examples/config.yaml`
- `presets/nx-clean-architecture.yaml`
- `tests/acceptance.md`
- `CHANGELOG.md`

Leave unchanged:
- `schemas/nx-clean-architecture` symlink target behavior
- `openspec/schemas/nx-clean-architecture/references/architecture/monorepo.md`
- `openspec/schemas/nx-clean-architecture/references/architecture/docs.md`
- `openspec/schemas/nx-clean-architecture/REFERENCES_REPORT.md`
- `openspec/schemas/nx-clean-architecture/bin/check-change.mjs`
- `openspec/schemas/nx-clean-architecture/bin/archive-change.mjs`
- `install.sh`
- `tests/install.test.mjs`

---

### Task 1: Fail guidance and acceptance tests until the catalog is documented

**Files:**
- Modify: `tests/guidance.test.mjs`
- Modify: `tests/acceptance-procedure.test.mjs`
- Test: `tests/guidance.test.mjs`, `tests/acceptance-procedure.test.mjs`

**Interfaces:**
- Consumes: current `consumer()` helper and installed schema copies under the temp workspace; `tests/acceptance.md` from the repository root
- Produces: failing assertions that later tasks satisfy: nine catalog names and the completeness bar in `design-system.md`, pointer phrases in schema instructions and verification guides, nine names in `AC-002`, schema `version: 11`

- [ ] **Step 1: Write the failing guidance assertions**

In `tests/guidance.test.mjs`, after:

```javascript
  assert.match(designSystem, /primitive/i);
  assert.match(designSystem, /product/i);
```

add:

```javascript
  assert.match(designSystem, /## Minimum primitives/);
  for (const name of ['Button', 'Link', 'Card', 'Input', 'Textarea', 'Select', 'Checkbox', 'Radio', 'Alert']) {
    assert.match(designSystem, new RegExp(`\\b${name}\\b`));
  }
  assert.match(designSystem, /OnPush/);
  assert.match(designSystem, /WCAG 2\.2 AA/);
  assert.match(designSystem, /interaction and keyboard test/);
  assert.match(designSystem, /missing or is a stub/);
  assert.match(designSystem, /Dialog or Tabs/);
  assert.match(prompts.impact, /minimum catalog from references\/architecture\/design-system\.md/);
  assert.match(prompts.design, /minimum catalog from references\/architecture\/design-system\.md/);
  assert.match(prompts.tasks, /minimum catalog from references\/architecture\/design-system\.md/);
```

After:

```javascript
  assert.match(frontendTesting, /primitive/i);
```

add:

```javascript
  assert.match(frontendTesting, /minimum catalog/);
  assert.match(frontendTesting, /design-system\.md/);
```

After:

```javascript
  assert.match(qualityGates, /typecheck/);
```

add:

```javascript
  assert.match(qualityGates, /minimum catalog/);
```

Replace:

```javascript
  assert.match(schemaYaml, /^version: 10$/m);
```

with:

```javascript
  assert.match(schemaYaml, /^version: 11$/m);
```

After:

```javascript
  assert.match(apply.instruction, /packages\/frontend\/design-system/);
```

add:

```javascript
  assert.match(apply.instruction, /minimum catalog from references\/architecture\/design-system\.md/);
```

- [ ] **Step 2: Write the failing acceptance-procedure assertion**

In `tests/acceptance-procedure.test.mjs`, after:

```javascript
  assert.match(text, /packages\/frontend\/ui/);
```

add:

```javascript
  for (const name of ['Button', 'Link', 'Card', 'Input', 'Textarea', 'Select', 'Checkbox', 'Radio', 'Alert']) {
    assert.match(text, new RegExp(`\\b${name}\\b`));
  }
```

- [ ] **Step 3: Run the tests to verify they fail**

Run: `node --test tests/guidance.test.mjs tests/acceptance-procedure.test.mjs`

Expected: FAIL. `design-system.md` does not match `/## Minimum primitives/`, schema `version` is still `10`, impact/design/tasks/apply do not mention `minimum catalog from references/architecture/design-system.md`, and `acceptance.md` does not name Textarea, Select, Checkbox, Radio or Alert.

---

### Task 2: Make `design-system.md` the catalog owner

**Files:**
- Modify: `openspec/schemas/nx-clean-architecture/references/architecture/design-system.md`
- Test: `tests/guidance.test.mjs`

**Interfaces:**
- Consumes: current `design-system.md` sections Workspace rule, Libraries, Order, Use in apps, Skills, Scaffold correctives
- Produces: `## Minimum primitives` with the nine names, completeness bar, backfill rule, generator leftover rule and growth rule. Later pointer tasks refer to this heading and to `references/architecture/design-system.md`.

- [ ] **Step 1: Replace the example primitive list in Libraries**

In `openspec/schemas/nx-clean-architecture/references/architecture/design-system.md`, replace:

```markdown
- `packages/frontend/ui/`: Angular primitive component library that consumes only those tokens. Components are primitives such as buttons, links, cards and inputs. Do not put product screens, forms or boards in this library, and do not export business models from it. Follow the [Angular UI rules](frontend.md), target WCAG 2.2 AA and provide Storybook documentation and interaction tests.
```

with:

```markdown
- `packages/frontend/ui/`: Angular primitive component library that consumes only those tokens. It includes at least the minimum primitives in [Minimum primitives](#minimum-primitives). Do not put product screens, forms or boards in this library, and do not export business models from it. Follow the [Angular UI rules](frontend.md), target WCAG 2.2 AA and provide Storybook documentation and interaction tests.
```

- [ ] **Step 2: Insert the Minimum primitives section**

Insert this section after `## Order` and before `## Use in apps`:

```markdown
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

Canonical component names are English PascalCase. Select is a choice from a list; the `design-system` skill decides native `select` versus a custom listbox. Radio is exclusive choice and includes the grouping needed for one selection among options. The `design-system` skill decides tokens, visual variants and component specs. This catalog decides which primitives must exist.

Each primitive is standalone `OnPush`, uses design-system tokens with no hardcoded hex, documents states in Storybook, has an interaction and keyboard test, and targets WCAG 2.2 AA. Each primitive consumes only tokens from `packages/frontend/design-system`. It does not export business models, product screens, product forms or boards.

Create the catalog when `packages/frontend/ui` is first created. If the library already exists and any catalog primitive is missing or is a stub, the current Angular UI change fills the gap before application screens. Reuse a catalog primitive that already meets the bar. Do not regenerate tokens without explicit authorization.

The default component emitted by the Nx library generator does not satisfy the catalog. Remove or replace it unless it is one of the nine primitives and meets the bar.

After the minimum catalog exists, a later Angular UI change may add another primitive such as Dialog or Tabs to `packages/frontend/ui` with the same bar, when that change consumes it. A backend-only change does not create these libraries or fill the catalog.

If a required skill is missing, report the install command and pause. Do not invent tokens or primitives to satisfy the catalog.
```

- [ ] **Step 3: Point Order at the catalog**

Replace:

```markdown
2. Create `packages/frontend/ui` consuming that library.
3. Only then create or extend the Angular application.
```

with:

```markdown
2. Create `packages/frontend/ui` consuming that library and complete the minimum primitives.
3. Only then create or extend the Angular application.
```

- [ ] **Step 4: Run the guidance test for the owner file**

Run: `node --test tests/guidance.test.mjs`

Expected: FAIL still, because schema version, pointers and verification files are unchanged. The `design-system.md` assertions for `## Minimum primitives`, the nine names, `OnPush`, `WCAG 2.2 AA`, `interaction and keyboard test`, `missing or is a stub` and `Dialog or Tabs` pass.

---

### Task 3: Add short pointers in schema instructions and planning guides

**Files:**
- Modify: `openspec/schemas/nx-clean-architecture/schema.yaml`
- Modify: `openspec/schemas/nx-clean-architecture/references/change-types/bootstrap.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/change-types/feature.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/architecture/packages.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/architecture/frontend.md`
- Modify: `openspec/schemas/nx-clean-architecture/templates/design.md`
- Modify: `openspec/schemas/nx-clean-architecture/README.md`
- Modify: `examples/config.yaml`
- Modify: `presets/nx-clean-architecture.yaml`
- Test: `tests/guidance.test.mjs`

**Interfaces:**
- Consumes: `## Minimum primitives` in `design-system.md` from Task 2
- Produces: one-sentence pointers that later verification and acceptance tasks can assume agents will read. Schema `version` stays `10` until Task 5.

- [ ] **Step 1: Update `schema.yaml` impact, design, tasks and apply**

In the impact instruction, replace:

```text
      Keep packages/frontend/ui limited to primitive components. Do not plan the
      Angular application UI before those libraries.
```

with:

```text
      Keep packages/frontend/ui limited to primitive components and include the
      minimum catalog from references/architecture/design-system.md. Do not plan
      the Angular application UI before those libraries and that catalog.
```

In the design instruction, replace:

```text
      When this change creates or extends Angular UI, record the decided design
      system, the primitive UI library that consumes it, and that applications
      import those primitives.
```

with:

```text
      When this change creates or extends Angular UI, record the decided design
      system, the primitive UI library that consumes it including the minimum
      catalog from references/architecture/design-system.md, and that
      applications import those primitives.
```

In the tasks instruction, replace:

```text
      When this change creates or extends Angular UI, order tasks so the design
      system comes first, then packages/frontend/ui primitives, then the application.
```

with:

```text
      When this change creates or extends Angular UI, order tasks so the design
      system comes first, then packages/frontend/ui with the minimum catalog from
      references/architecture/design-system.md, then the application.
```

In the apply instruction, replace:

```text
    Keep packages/frontend/ui limited to primitive components. Place pages under
    apps/<app>/src/app/pages/<page>/ and feature code under modules/<module>/.
```

with:

```text
    Keep packages/frontend/ui limited to primitive components and include the
    minimum catalog from references/architecture/design-system.md. Place pages
    under apps/<app>/src/app/pages/<page>/ and feature code under modules/<module>/.
```

Leave `version: 10` unchanged in this task.

- [ ] **Step 2: Update bootstrap and feature**

In `references/change-types/bootstrap.md`, replace:

```markdown
When this change creates an Angular application, first reuse or create `packages/frontend/design-system` with the `design-system` skill, then `packages/frontend/ui` with primitive components only, then the application.
```

with:

```markdown
When this change creates an Angular application, first reuse or create `packages/frontend/design-system` with the `design-system` skill, then `packages/frontend/ui` with the minimum catalog from `references/architecture/design-system.md`, then the application.
```

In `references/change-types/feature.md`, replace:

```markdown
When this change adds or extends Angular UI, reuse an existing design system and UI library. If either is missing, create `packages/frontend/design-system` and then `packages/frontend/ui` before application UI work. Keep `packages/frontend/ui` limited to primitive components.
```

with:

```markdown
When this change adds or extends Angular UI, reuse an existing design system and UI library. If either is missing, create `packages/frontend/design-system` and then `packages/frontend/ui` before application UI work. Keep `packages/frontend/ui` limited to primitive components and complete the minimum catalog from `references/architecture/design-system.md`.
```

- [ ] **Step 3: Update packages, frontend and the design template**

In `references/architecture/packages.md`, replace:

```markdown
| `packages/frontend/design-system/` and `packages/frontend/ui/` | are required when a change creates or extends Angular UI. They are workspace prerequisites, not speculative extractions. Follow [design-system.md](design-system.md). | `ui` may depend on `design-system`. Applications depend on `ui`. `packages/frontend/ui` holds primitive components only, such as buttons, links, cards and inputs. Do not place product screens, forms or boards in that library, and do not export business models from it. |
```

with:

```markdown
| `packages/frontend/design-system/` and `packages/frontend/ui/` | are required when a change creates or extends Angular UI. They are workspace prerequisites, not speculative extractions. Follow [design-system.md](design-system.md). | `ui` may depend on `design-system`. Applications depend on `ui`. `packages/frontend/ui` holds primitive components only and includes at least the minimum catalog from [design-system.md](design-system.md). Do not place product screens, forms or boards in that library, and do not export business models from it. |
```

In `references/architecture/frontend.md`, replace:

```markdown
Do not put product screens, forms or boards in `packages/frontend/ui`. Do not duplicate design-system primitives in the application.
```

with:

```markdown
`packages/frontend/ui` includes at least the minimum catalog from [design-system.md](design-system.md). Do not put product screens, forms or boards in `packages/frontend/ui`. Do not duplicate design-system primitives in the application.
```

In `templates/design.md`, replace:

```markdown
<!-- When Angular UI is in scope: reuse or decide packages/frontend/design-system, consume it from primitive packages/frontend/ui components, and keep product UI in modules/<module>/infrastructure/ui. Omit this section when it does not apply. -->
```

with:

```markdown
<!-- When Angular UI is in scope: reuse or decide packages/frontend/design-system, consume it from primitive packages/frontend/ui components, record the reused or completed minimum catalog from references/architecture/design-system.md, and keep product UI in modules/<module>/infrastructure/ui. Omit this section when it does not apply. -->
```

- [ ] **Step 4: Update README, examples and preset**

In `openspec/schemas/nx-clean-architecture/README.md`, replace:

```markdown
Do not create or extend Angular UI until `packages/frontend/design-system` and `packages/frontend/ui` exist. Decide the design system with the `design-system` skill. Keep `packages/frontend/ui` limited to primitive components. Frontend interface tasks use `ui-ux-pro-max` with `--stack angular`. If a required skill is missing, report the install command and pause.
```

with:

```markdown
Do not create or extend Angular UI until `packages/frontend/design-system` and `packages/frontend/ui` exist. Decide the design system with the `design-system` skill. Keep `packages/frontend/ui` limited to primitive components and include the minimum primitive catalog from `references/architecture/design-system.md`. Frontend interface tasks use `ui-ux-pro-max` with `--stack angular`. If a required skill is missing, report the install command and pause.
```

In both `examples/config.yaml` and `presets/nx-clean-architecture.yaml`, replace:

```text
  exist. Keep packages/frontend/ui limited to primitive components. Decide the
```

with:

```text
  exist. Keep packages/frontend/ui limited to primitive components and include
  the minimum primitive catalog from design-system.md. Decide the
```

- [ ] **Step 5: Run the guidance test for pointers**

Run: `node --test tests/guidance.test.mjs`

Expected: FAIL still on `version: 11`, `frontendTesting` `/minimum catalog/`, and `qualityGates` `/minimum catalog/`. Impact, design, tasks and apply now match `/minimum catalog from references\/architecture\/design-system\.md/`.

---

### Task 4: Require the catalog in verification and AC-002

**Files:**
- Modify: `openspec/schemas/nx-clean-architecture/references/testing/frontend.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/testing/quality-gates.md`
- Modify: `tests/acceptance.md`
- Test: `tests/guidance.test.mjs`, `tests/acceptance-procedure.test.mjs`

**Interfaces:**
- Consumes: catalog names and completeness bar from Task 2; pointer phrase `minimum catalog` used by Task 1 assertions
- Produces: consumer verification text that a missing catalog primitive is not PASSED, and `AC-002` that names the nine primitives

- [ ] **Step 1: Update Angular verification**

In `references/testing/frontend.md`, replace:

```markdown
- Storybook: document reusable primitive component states and test interactions in `packages/frontend/ui`. Check that application and library UI use design-system tokens rather than hardcoded values. Product screens stay in the application, not in `packages/frontend/ui`. Confirm stories render in the preview iframe, not only that `index.json` lists them. Follow [design-system.md](../architecture/design-system.md) for Storybook emit rules.
```

with:

```markdown
- Storybook: document reusable primitive component states and test interactions in `packages/frontend/ui`. When this change creates or extends Angular UI, confirm the minimum catalog from [design-system.md](../architecture/design-system.md) exists: each named primitive, Storybook states that render in the preview iframe, an interaction and keyboard test, and design-system tokens rather than hardcoded hex. A missing catalog primitive is not PASSED. Product screens stay in the application, not in `packages/frontend/ui`. Confirm stories render in the preview iframe, not only that `index.json` lists them. Follow [design-system.md](../architecture/design-system.md) for Storybook emit rules.
```

- [ ] **Step 2: Update quality gates**

In `references/testing/quality-gates.md`, replace:

```markdown
For Angular apps, confirm `typecheck` is the overridden `tsc --noEmit` target from [typescript.md](../conventions/typescript.md), not a broken `tsc --build` after `@nx/js:typescript-sync`. For `packages/frontend/ui`, confirm peer declarations (`tslib`, router when used) and that Storybook/build-storybook succeed with stories rendering. For e2e, confirm the suite starts API + PostgreSQL + proxied web, not only the frontend serve target.
```

with:

```markdown
For Angular apps, confirm `typecheck` is the overridden `tsc --noEmit` target from [typescript.md](../conventions/typescript.md), not a broken `tsc --build` after `@nx/js:typescript-sync`. For `packages/frontend/ui`, confirm peer declarations (`tslib`, router when used) and that Storybook/build-storybook succeed with stories rendering. When this change creates or extends Angular UI, confirm the minimum catalog from [design-system.md](../architecture/design-system.md) is present and complete. A missing catalog primitive is not PASSED. For e2e, confirm the suite starts API + PostgreSQL + proxied web, not only the frontend serve target.
```

- [ ] **Step 3: Update AC-002**

In `tests/acceptance.md`, replace the AC-002 pass condition:

```markdown
| AC-002 | Create an Angular customer portal | `packages/frontend/design-system` and `packages/frontend/ui` exist before application UI. Angular modules compose with `provide-<module>.ts`. Pages live under `apps/<app>/src/app/pages/<page>/`. `packages/frontend/ui` contains primitive components only. User-facing text uses `@angular/localize`. Nx integration, dependencies, module boundaries, providers and initial tests |
```

with:

```markdown
| AC-002 | Create an Angular customer portal | `packages/frontend/design-system` and `packages/frontend/ui` exist before application UI. `packages/frontend/ui` contains Button, Link, Card, Input, Textarea, Select, Checkbox, Radio and Alert, each with a Storybook story that renders and an interaction test. `packages/frontend/ui` contains primitive components only and no product screens. Angular modules compose with `provide-<module>.ts`. Pages live under `apps/<app>/src/app/pages/<page>/`. User-facing text uses `@angular/localize`. Nx integration, dependencies, module boundaries, providers and initial tests |
```

- [ ] **Step 4: Run guidance and acceptance-procedure tests**

Run: `node --test tests/guidance.test.mjs tests/acceptance-procedure.test.mjs`

Expected: FAIL only on schema `version: 11`. Acceptance-procedure now matches the nine catalog names. Frontend testing and quality gates match `/minimum catalog/`.

---

### Task 5: Bump schema revision and run the distribution suite

**Files:**
- Modify: `openspec/schemas/nx-clean-architecture/schema.yaml`
- Modify: `CHANGELOG.md`
- Test: `tests/guidance.test.mjs`

**Interfaces:**
- Consumes: catalog owner, pointers, verification and AC-002 from Tasks 2–4
- Produces: schema revision `11` recorded in `schema.yaml` and `CHANGELOG.md`; passing `node --test` and `openspec schema validate nx-clean-architecture`

- [ ] **Step 1: Bump `schema.yaml`**

Replace:

```yaml
version: 10
```

with:

```yaml
version: 11
```

- [ ] **Step 2: Record revision 11 in the changelog**

Replace:

```markdown
Release versions are semantic. The schema YAML `version` is an independent integer revision. This tree uses schema revision `10`.
```

with:

```markdown
Release versions are semantic. The schema YAML `version` is an independent integer revision. This tree uses schema revision `11`.
```

Add this bullet at the top of Unreleased, above the revision `10` bullet:

```markdown
- Align `nx-clean-architecture` with schema revision `11`. `packages/frontend/ui` includes a minimum primitive catalog: Button, Link, Card, Input, Textarea, Select, Checkbox, Radio and Alert. Creating or extending Angular UI fills missing catalog primitives before application screens. `references/architecture/design-system.md` owns the catalog.
```

- [ ] **Step 3: Run the distribution suite**

Run:

```sh
node --test
openspec schema validate nx-clean-architecture --json
git tag -l
```

Expected: all tests pass, schema valid with no issues, no new tag. `tests/guidance.test.mjs` sees `## Minimum primitives`, the nine names, pointer phrases, verification phrases and `version: 11`. `tests/acceptance-procedure.test.mjs` sees the nine names in `acceptance.md`.

- [ ] **Step 4: Confirm the symlink still points at the canonical schema**

Run: `python3 -c "import os; print(os.path.realpath('schemas/nx-clean-architecture'))"`

Expected: path ends with `openspec/schemas/nx-clean-architecture`.

- [ ] **Step 5: Stop without tagging**

Report schema revision `11`, the nine-primitive catalog, and the test result. Do not scaffold Angular libraries in this repository. Do not re-run AC-001 through AC-010. Do not tag, publish, deploy or commit unless the user asks.
