# Zensical workspace documentation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Teach `nx-clean-architecture` that every consumer workspace documents itself in one Zensical Nx project at `docs/`.

**Architecture:** Add `references/architecture/docs.md` and route it from proposal, impact, design, verification, tasks and apply. Bump schema revision `7` to `8`. Keep the eight-artifact graph, approval gates, checker and archive wrapper unchanged. Do not scaffold a Zensical site in this repository.

**Tech Stack:** OpenSpec 2.4.1 schema YAML and Markdown references, Node.js `node --test`. Consumer workspaces use Zensical, Python and `uv` only inside `docs/`.

## Global Constraints

- Generator is Zensical. Do not choose MkDocs, VitePress, Docusaurus or another stack.
- One Nx project named `docs` with root `docs/`. Not `packages/docs`.
- `zensical.toml` sets `docs_dir` to `content` and `site_dir` to `site`. The Zensical default `docs_dir = docs` is forbidden.
- Apps and microservices have `technical/`, `engineering/` and `product/` sections. Libraries are documented under `docs/content/workspace/`.
- Every Zensical page is English.
- If `docs/` is missing, the current change creates or reuses it, including backend-only changes.
- When a change touches an app, a microservice or the workspace, assess whether pages must change. Update only when needed.
- Python and `uv` stay inside `docs/`. Do not ask which application framework, ORM, database or documentation generator to use.
- Markdown is written by hand. Do not generate pages from OpenAPI in this revision.
- Package READMEs and Storybook stay required.
- Edit only `openspec/schemas/nx-clean-architecture/`. `schemas/nx-clean-architecture` is a symlink to that folder. Do not replace the symlink with a copy.
- Keep `examples/config.yaml` and `presets/nx-clean-architecture.yaml` identical.
- Leave `tests/acceptance.md` and `docs/validation/nx-clean-architecture.md` unchanged.
- Do not change `bin/check-change.mjs`, `bin/archive-change.mjs` or `install.sh`.
- Do not create `references/testing/docs.md`.
- Do not re-run AC-001 through AC-010.
- Do not tag, publish or deploy.
- Do not edit `TODO.md`.
- Do not commit unless the user asks.

## File map

Create:
- `openspec/schemas/nx-clean-architecture/references/architecture/docs.md`

Modify:
- `tests/guidance.test.mjs`
- `tests/install.test.mjs`
- `openspec/schemas/nx-clean-architecture/schema.yaml`
- `openspec/schemas/nx-clean-architecture/references/architecture/monorepo.md`
- `openspec/schemas/nx-clean-architecture/references/architecture/packages.md`
- `openspec/schemas/nx-clean-architecture/references/conventions/dependencies.md`
- `openspec/schemas/nx-clean-architecture/references/conventions/naming.md`
- `openspec/schemas/nx-clean-architecture/references/change-types/bootstrap.md`
- `openspec/schemas/nx-clean-architecture/references/change-types/feature.md`
- `openspec/schemas/nx-clean-architecture/references/change-types/bugfix.md`
- `openspec/schemas/nx-clean-architecture/references/change-types/refactor.md`
- `openspec/schemas/nx-clean-architecture/references/testing/quality-gates.md`
- `openspec/schemas/nx-clean-architecture/templates/impact.md`
- `openspec/schemas/nx-clean-architecture/templates/design.md`
- `openspec/schemas/nx-clean-architecture/templates/verification.md`
- `openspec/schemas/nx-clean-architecture/templates/tasks.md`
- `openspec/schemas/nx-clean-architecture/README.md`
- `README.md`
- `examples/config.yaml`
- `presets/nx-clean-architecture.yaml`
- `CHANGELOG.md`

Leave unchanged:
- `schemas/nx-clean-architecture` symlink target behavior
- `tests/acceptance.md`
- `tests/acceptance-procedure.test.mjs`
- `docs/validation/nx-clean-architecture.md`
- `install.sh`
- `openspec/schemas/nx-clean-architecture/bin/check-change.mjs`
- `openspec/schemas/nx-clean-architecture/bin/archive-change.mjs`
- `TODO.md`

---

### Task 1: Fail tests until docs guidance is installed and routed

**Files:**
- Modify: `tests/guidance.test.mjs`
- Modify: `tests/install.test.mjs`
- Test: `tests/guidance.test.mjs`
- Test: `tests/install.test.mjs`

**Interfaces:**
- Consumes: current `consumer()` helper and install assertions
- Produces: failing assertions that later tasks satisfy: `references/architecture/docs.md` exists, impact/design/verification/apply mention `docs/` and Zensical, installed consumer config mentions Zensical in `docs/`

- [ ] **Step 1: Write the failing guidance assertions**

In `tests/guidance.test.mjs`, change the `routes` object to:

```javascript
const routes = {
  proposal: ['change-types/bootstrap', 'change-types/feature', 'change-types/bugfix', 'change-types/refactor'],
  impact: ['architecture/monorepo', 'architecture/packages', 'architecture/design-system', 'architecture/docs', 'architecture/events', 'conventions/dependencies'],
  'scope-approval': [],
  specs: [],
  design: ['architecture/frontend', 'architecture/design-system', 'architecture/microservices', 'architecture/packages',
    'architecture/docs', 'architecture/events', 'conventions/typescript', 'conventions/naming', 'conventions/error-handling'],
  verification: ['testing/frontend', 'testing/backend', 'testing/tdd', 'testing/quality-gates'],
  tasks: ['testing/tdd'],
  'implementation-approval': [],
};
```

After the existing `assert.match(prompts.impact, /packages\/frontend\/ui/);` line, add:

```javascript
  assert.match(prompts.impact, /references\/architecture\/docs\.md/);
  assert.match(prompts.impact, /docs\//);
  assert.match(prompts.impact, /Zensical/);
  assert.match(prompts.design, /references\/architecture\/docs\.md/);
  assert.match(prompts.verification, /references\/architecture\/docs\.md/);
  assert.match(prompts.tasks, /docs\/content/);
  assert.match(apply.instruction, /docs\//);
  assert.match(apply.instruction, /Zensical/);
```

After `assert.match(packages, /ng-openapi/);`, add:

```javascript
  const docs = readFileSync(join(root, schema, 'references/architecture/docs.md'), 'utf8');
  const monorepo = readFileSync(join(root, schema, 'references/architecture/monorepo.md'), 'utf8');
  const dependencies = readFileSync(join(root, schema, 'references/conventions/dependencies.md'), 'utf8');
  const qualityGates = readFileSync(join(root, schema, 'references/testing/quality-gates.md'), 'utf8');
  assert.match(docs, /Zensical/);
  assert.match(docs, /docs_dir/);
  assert.match(docs, /content/);
  assert.match(docs, /platform:docs/);
  assert.match(docs, /technical\//);
  assert.match(docs, /engineering\//);
  assert.match(docs, /product\//);
  assert.match(docs, /docs\/content\/workspace\//);
  assert.doesNotMatch(docs, /packages\/docs/);
  assert.match(monorepo, /docs\//);
  assert.match(dependencies, /platform:docs/);
  assert.match(qualityGates, /pnpm nx build docs/);
  assert.match(naming, /Zensical/);
```

- [ ] **Step 2: Write the failing install assertions**

In `tests/install.test.mjs`, after `assert.equal(existsSync(join(schema, 'references/architecture/events.md')), true);`, add:

```javascript
  assert.equal(existsSync(join(schema, 'references/architecture/docs.md')), true);
```

After `assert.match(createdConfig, /ui-ux-pro-max/);` in the create-workspace test, add:

```javascript
  assert.match(createdConfig, /Zensical/);
  assert.match(createdConfig, /docs\//);
```

- [ ] **Step 3: Run tests to verify they fail**

Run: `node --test tests/guidance.test.mjs tests/install.test.mjs`

Expected: FAIL. `guidance.test.mjs` fails because impact instructions do not include `references/architecture/docs.md`. `install.test.mjs` fails because `docs.md` is missing.

- [ ] **Step 4: Stop without implementing guidance yet**

Do not create `docs.md` in this task. Do not commit unless the user asks.

---

### Task 2: Add the Zensical docs reference

**Files:**
- Create: `openspec/schemas/nx-clean-architecture/references/architecture/docs.md`
- Test: `tests/guidance.test.mjs`

**Interfaces:**
- Consumes: approved spec layout, tags, content tree and update rules
- Produces: `references/architecture/docs.md` that later schema instructions tell agents to read

- [ ] **Step 1: Write `references/architecture/docs.md`**

Create `openspec/schemas/nx-clean-architecture/references/architecture/docs.md` with the following content. Use a four-backtick fence in this plan only; the created file uses ordinary three-backtick fences around the tree.

````markdown
# Workspace documentation

Every consumer workspace documents itself in one Zensical Nx project named `docs` with root `docs/`. Do not create `packages/docs`. Do not choose MkDocs, VitePress, Docusaurus or another generator. Python, `uv` and Zensical stay inside `docs/`. The rest of the workspace stays on pnpm, Nx, Angular, NestJS, MikroORM and PostgreSQL.

```text
docs/
├── project.json
├── package.json
├── pyproject.toml
├── uv.lock
├── zensical.toml
├── content/
│   ├── index.md
│   ├── workspace/
│   ├── apps/<app-name>/
│   │   ├── technical/
│   │   ├── engineering/
│   │   └── product/
│   └── microservices/<service-name>/
│       ├── technical/
│       ├── engineering/
│       └── product/
└── site/
```

`zensical.toml` sets `docs_dir` to `content` and `site_dir` to `site`. The project root is already `docs/`, so the Zensical default `docs_dir = docs` is forbidden. Gitignore `site/`, `.venv/` and other generated Python or Zensical output. `package.json` exists so Nx and pnpm can discover the project. Scripts delegate to `uv` and `zensical`. Nx `serve` runs `zensical serve`. Nx `build` runs `zensical build`. Add `docs` to `pnpm-workspace.yaml`.

Write every page in English.

- `docs/content/index.md`: site home. Point to workspace, apps and microservices.
- `docs/content/workspace/`: monorepo setup, contribution, `packages/shared/*`, `packages/frontend/*`, `packages/backend/*`, design system and `packages/frontend/ui`.
- `docs/content/apps/<app-name>/technical/`, `engineering/` and `product/`: architecture and consumed APIs; setup, tests and contribution; usage of that app.
- `docs/content/microservices/<service-name>/technical/`, `engineering/` and `product/`: architecture, HTTP/OpenAPI, events and persistence; setup, tests and contribution; observable service behavior for a person who uses or integrates it.

Libraries have no product section. Document them under `docs/content/workspace/`, or in the technical section of the app or service that consumes them. Zensical navigation follows Workspace, then each app, then each microservice.

When `docs/` is first created, the minimum content is `index.md` and `workspace/`. Add `apps/<app-name>/` or `microservices/<service-name>/` when that project already exists or is created in the same change.

Package READMEs stay required. Storybook stays required for `packages/frontend/ui`. OpenAPI stays generated with `@nestjs/swagger`. A technical page may summarize or link that contract. It does not replace it. Write Markdown by hand. Do not generate pages from OpenAPI or source code.

`docs` declares `platform:docs`, `type:docs` and `scope:shared`. No application, microservice or library imports `docs`. `docs` imports no application, microservice or library.

Inspect the workspace first. Cite whether `docs/` exists. If it is missing, create or reuse it in this change, including a backend-only change. Do not pick another generator.

When a change touches an Angular app, a NestJS microservice, shared libraries, the design system or workspace setup, assess whether pages must change. Update the matching pages when observable product behavior, a public contract, setup, or the way a person works in that project changes. A pure internal refactor may leave pages unchanged. Record that decision. Land documentation edits in the same task group as the work that caused them.

Verify with `pnpm nx build docs`, or the project's actual `build` target if the workspace named it differently. Confirm the target exists. If `uv`, Python, Zensical or the `build` target is missing, record `BLOCKED`. If the build fails, record `FAILED`. If pages were correctly left unchanged, record `NOT_APPLICABLE` with the reason. Do not invent a successful build.
````

- [ ] **Step 2: Confirm the new file is present and the suite still fails on routing**

Run: `test -f openspec/schemas/nx-clean-architecture/references/architecture/docs.md && node --test tests/guidance.test.mjs`

Expected: file exists. Guidance test still FAIL because impact instructions do not yet list `references/architecture/docs.md`.

- [ ] **Step 3: Stop without committing unless the user asks**

---

### Task 3: Update architecture, convention and change-type guides

**Files:**
- Modify: `openspec/schemas/nx-clean-architecture/references/architecture/monorepo.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/architecture/packages.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/conventions/dependencies.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/conventions/naming.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/change-types/bootstrap.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/change-types/feature.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/change-types/bugfix.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/change-types/refactor.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/testing/quality-gates.md`
- Test: `tests/guidance.test.mjs`

**Interfaces:**
- Consumes: `references/architecture/docs.md` from Task 2
- Produces: monorepo layout, tags, English Zensical pages, change-type create/update rules, and the docs build gate

- [ ] **Step 1: Add `docs/` to the monorepo tree**

In `references/architecture/monorepo.md`, replace the tree with:

```text
├── nx.json
├── package.json
├── pnpm-workspace.yaml
├── pnpm-lock.yaml
├── tsconfig.base.json
├── eslint.config.mjs
├── openspec/
│   ├── config.yaml
│   ├── schemas/nx-clean-architecture/
│   ├── specs/
│   └── changes/
├── docs/
├── apps/<app-name>/
├── microservices/<service-name>/
└── packages/
    ├── frontend/design-system/
    ├── frontend/ui/
    ├── frontend/<package-name>/
    ├── backend/<package-name>/
    ├── shared/arch/
    └── shared/<package-name>/
```

After the tags sentence, add:

```markdown
`docs/` is the Zensical workspace documentation project. It declares `platform:docs`, `type:docs` and `scope:shared`. Follow [docs.md](docs.md).
```

- [ ] **Step 2: Point package READMEs at workspace docs without replacing them**

At the end of `references/architecture/packages.md`, add:

```markdown
Each package still keeps its own `README.md`. Workspace, library and design-system documentation for people also lives in the Zensical project at `docs/`. Follow [docs.md](docs.md). Do not create `packages/docs`.
```

- [ ] **Step 3: Isolate `platform:docs` in dependency rules**

At the end of `references/conventions/dependencies.md`, add:

```markdown
`docs` declares `platform:docs`, `type:docs` and `scope:shared`. No application, microservice or library imports `docs`. `docs` imports no application, microservice or library. `@nx/enforce-module-boundaries` treats `platform:docs` as isolated from frontend, backend and shared code projects.
```

- [ ] **Step 4: Require English Zensical pages**

In `references/conventions/naming.md`, after the first paragraph, add:

```markdown
Zensical pages under `docs/content/` are English documentation. Do not write those pages in another language.
```

- [ ] **Step 5: Update the four change-type guides**

Append to `references/change-types/bootstrap.md`:

```markdown
Cite whether `docs/` exists. If it is missing, create or reuse the Zensical project at `docs/` in this change. Follow `references/architecture/docs.md`. Do not choose another documentation generator. Minimum first content is `docs/content/index.md` and `docs/content/workspace/`. Add app or microservice sections for projects that already exist or that this change creates.
```

Append to `references/change-types/feature.md`:

```markdown
Cite whether `docs/` exists and create or reuse it when missing. When this change alters observable product behavior, a public contract, setup, or the way a person works in an app, service or the workspace, update the matching Zensical pages under `docs/content/` in the same task groups as that work. Follow `references/architecture/docs.md`.
```

Append to `references/change-types/bugfix.md`:

```markdown
Cite whether `docs/` exists and create or reuse it when missing. If the defect or the fix changes observable behavior, a public contract, setup, or documented usage, update the matching Zensical pages. Follow `references/architecture/docs.md`. If pages stay correct, record that no documentation update is needed.
```

Append to `references/change-types/refactor.md`:

```markdown
Cite whether `docs/` exists and create or reuse it when missing. A pure internal refactor may leave Zensical pages unchanged when observable behavior, public contracts and setup stay the same. Record that decision. If setup or documented architecture changes, update `docs/content/`. Follow `references/architecture/docs.md`.
```

- [ ] **Step 6: Add the docs build to quality gates**

At the end of `references/testing/quality-gates.md`, add:

```markdown
When this change creates `docs/` or updates Zensical pages, run `pnpm nx build docs`, or the project's actual `build` target if the workspace named it differently. Confirm that target exists. Name the `docs/content/` paths that had to change. Missing `uv`, Python, Zensical or the `build` target is `BLOCKED`. A failed build is `FAILED`. If documentation was assessed and left unchanged, record `NOT_APPLICABLE` with the reason. Do not invent a successful docs build.
```

- [ ] **Step 7: Re-run guidance tests**

Run: `node --test tests/guidance.test.mjs`

Expected: still FAIL on missing schema instruction routes, but the new file-content assertions for `docs.md`, `monorepo.md`, `dependencies.md`, `quality-gates.md` and `naming.md` pass.

- [ ] **Step 8: Stop without committing unless the user asks**

---

### Task 4: Route docs guidance through schema revision 8

**Files:**
- Modify: `openspec/schemas/nx-clean-architecture/schema.yaml`
- Modify: `openspec/schemas/nx-clean-architecture/templates/impact.md`
- Modify: `openspec/schemas/nx-clean-architecture/templates/design.md`
- Modify: `openspec/schemas/nx-clean-architecture/templates/verification.md`
- Modify: `openspec/schemas/nx-clean-architecture/templates/tasks.md`
- Test: `tests/guidance.test.mjs`

**Interfaces:**
- Consumes: `references/architecture/docs.md` and the updated guides from Tasks 2 and 3
- Produces: schema revision `8` instructions that name `docs/` and Zensical

- [ ] **Step 1: Bump the schema version and description reminder**

In `openspec/schemas/nx-clean-architecture/schema.yaml`, set `version: 8`.

- [ ] **Step 2: Update proposal instructions**

After the design-system paragraph in the proposal instruction, add:

```yaml
      Cite whether docs/ exists. If it is missing, this change creates or reuses
      the Zensical project at docs/. Read references/architecture/docs.md through
      the matching change-type guide. Do not ask which documentation generator to use.
```

- [ ] **Step 3: Update impact instructions**

Change the impact reference list to:

```yaml
      references/architecture/monorepo.md, references/architecture/packages.md,
      references/architecture/design-system.md, references/architecture/docs.md,
      references/architecture/events.md
      and references/conventions/dependencies.md.
```

After the design-system impact paragraph, add:

```yaml
      Cite whether docs/ exists. Reuse it when present. If it is missing, include
      the Zensical project at docs/ in this change. Follow references/architecture/docs.md.
      Do not propose packages/docs or another generator. When this change touches
      an app, a microservice or the workspace, assess whether Zensical pages must change.
```

- [ ] **Step 4: Update design instructions**

Add this bullet to the design reference list:

```yaml
      - Workspace documentation: references/architecture/docs.md
```

After the Angular UI design paragraph, add:

```yaml
      Record whether docs/ is reused or created, the Zensical layout under
      docs/content/, and which pages this change updates or leaves unchanged.
```

- [ ] **Step 5: Update verification, tasks and apply instructions**

In verification, after the backend reference sentence, add:

```yaml
      Add references/architecture/docs.md when this change creates docs/ or
      updates Zensical pages. Record selected paths.
```

In tasks, after the sentence about tests and documentation, add:

```yaml
      When this change creates docs/ or updates Zensical pages, put those
      docs/content edits in the same groups as the work that caused them.
      Include the docs build check. Do not collect documentation into a final group.
```

In apply, after the generated-client paragraph, add:

```yaml
    If docs/ is missing, create or reuse the Zensical project at docs/ before
    claiming the workspace layout is complete. Do not introduce another
    documentation generator. Update docs/content when the approved plan requires
    it. Run the docs build recorded in verification.md.
```

- [ ] **Step 6: Update templates**

Replace the Shared Packages comment in `templates/impact.md` with:

```markdown
## Shared Packages
<!-- Cite whether packages/shared/arch or another Result package already exists. Consumers, public surface, reuse or extraction rationale. Create packages/shared/arch only when this change needs Result or another generic primitive and none can be reused. Do not create packages/shared/result. When Angular UI is in scope, cite whether packages/frontend/design-system and packages/frontend/ui exist, and keep ui limited to primitives. Cite whether docs/ exists. Reuse or create the Zensical project at docs/. Do not propose packages/docs. Record whether Zensical pages must change. -->
```

Add this section to `templates/design.md` after Design System:

```markdown
## Documentation
<!-- Cite whether docs/ is reused or created. Record Zensical pages under docs/content/ that this change updates, or why pages stay unchanged. Omit this section only when the change cannot affect workspace, app or service documentation and docs/ already exists. -->
```

In `templates/verification.md`, after the Verification Plan comment, add:

```markdown
<!-- When docs/ is created or pages change, include a docs build check that starts at PENDING. Name the docs/content/ paths that must change. -->
```

In `templates/tasks.md`, after the documentation comment, add:

```markdown
     When docs/content pages change, land those edits in the same group as the work that caused them.
```

- [ ] **Step 7: Run guidance tests**

Run: `node --test tests/guidance.test.mjs`

Expected: PASS.

- [ ] **Step 8: Stop without committing unless the user asks**

---

### Task 5: Publish the stack note, READMEs and changelog

**Files:**
- Modify: `examples/config.yaml`
- Modify: `presets/nx-clean-architecture.yaml`
- Modify: `openspec/schemas/nx-clean-architecture/README.md`
- Modify: `README.md`
- Modify: `CHANGELOG.md`
- Test: `tests/install.test.mjs`
- Test: `tests/preset.test.mjs`
- Test: `tests/guidance.test.mjs`

**Interfaces:**
- Consumes: schema revision `8` from Task 4
- Produces: consumer context that names Zensical in `docs/`, identical preset and example config, changelog revision `8`

- [ ] **Step 1: Extend consumer context**

In both `examples/config.yaml` and `presets/nx-clean-architecture.yaml`, append this sentence to the `context` block, keeping the files identical:

```yaml
  Workspace documentation uses Zensical in docs/. Do not ask which
  documentation generator to use. If docs/ is missing, plan that project
  in the current change.
```

Then append to `tests/guidance.test.mjs` after the apply Zensical instruction assertion:

```javascript
  assert.match(apply.context, /Zensical/);
```

- [ ] **Step 2: Update schema and repository READMEs**

In `openspec/schemas/nx-clean-architecture/README.md`, after the events sentence in the stack paragraph, add:

```markdown
Workspace documentation uses Zensical in `docs/`. Follow `references/architecture/docs.md`. Do not create `packages/docs` or choose another generator.
```

Add this troubleshooting row:

```markdown
| A change invents a docs site outside `docs/` | Create or reuse the Zensical project at `docs/`. Read `references/architecture/docs.md` |
```

In repository `README.md`, after the design-system sentence in the opening paragraph, add:

```markdown
Workspace documentation uses Zensical in `docs/`.
```

- [ ] **Step 3: Record revision 8 in the changelog**

In `CHANGELOG.md`, change `This tree uses schema revision `7`.` to `This tree uses schema revision `8`.`

Add this bullet at the top of Unreleased:

```markdown
- Align `nx-clean-architecture` with schema revision `8`. Consumer workspaces document themselves in one Zensical Nx project at `docs/`. Apps and microservices have technical, engineering and product sections. Shared libraries, design system and setup live under `docs/content/workspace/`. If `docs/` is missing, the current change creates or reuses it.
```

- [ ] **Step 4: Run the distribution suite**

Run:

```sh
node --test
openspec schema validate nx-clean-architecture --json
git tag -l
```

Expected: all tests pass, schema valid with no issues, no new tag. `tests/preset.test.mjs` still sees identical preset and example config. `tests/install.test.mjs` finds `references/architecture/docs.md` and Zensical in created consumer context.

- [ ] **Step 5: Confirm the symlink still points at the canonical schema**

Run: `python3 -c "import os; print(os.path.realpath('schemas/nx-clean-architecture'))"`

Expected: path ends with `openspec/schemas/nx-clean-architecture`.

- [ ] **Step 6: Stop without tagging**

Report schema revision `8`, the new `docs.md` reference, and the test result. Do not create a Zensical site in this repository. Do not re-run AC-001 through AC-010. Do not tag, publish, deploy or commit unless the user asks.
