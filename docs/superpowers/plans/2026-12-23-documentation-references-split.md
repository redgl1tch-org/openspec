# Split documentation references Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move Zensical documentation guidance from `references/architecture/docs.md` into `references/documentation/` with a short index and eight page templates.

**Architecture:** Create `references/documentation/docs.md` as the index and one Markdown file per page template. Delete `references/architecture/docs.md`. Point every runtime route at `references/documentation/docs.md`. Agents read the index, then only the templates for pages the current change creates or updates. Bump schema revision `17` to `18`.

**Tech Stack:** OpenSpec schema YAML and Markdown references, Node.js `node --test`.

## Global Constraints

- New section is `references/documentation/`, sibling of `architecture/`, `conventions/` and `testing/`.
- Index file is `references/documentation/docs.md`.
- Template files are `home.md`, `workspace.md`, `app-technical.md`, `app-engineering.md`, `app-product.md`, `service-technical.md`, `service-engineering.md` and `service-product.md`.
- Delete `references/architecture/docs.md`.
- Always read `documentation/docs.md`. Then read only the templates for pages this change creates or updates.
- Do not rewrite NEXUS pages.
- Do not change Zensical project layout, nav format, theme, tags, isolation or heading rules.
- Move revision 17 templates without rewriting their headings or placeholder sentences.
- Edit only `openspec/schemas/nx-clean-architecture/`. `schemas/nx-clean-architecture` is a symlink to that folder. Do not replace the symlink with a copy.
- Do not change `bin/check-change.mjs`, `bin/archive-change.mjs` or `install.sh`.
- Keep approval gates, the eight-artifact graph, checker and archive wrapper unchanged.
- Do not commit unless the user asks.
- Spec: `docs/superpowers/specs/2026-12-23-documentation-references-split-design.md`.

## File map

Create:

- `openspec/schemas/nx-clean-architecture/references/documentation/docs.md`
- `openspec/schemas/nx-clean-architecture/references/documentation/home.md`
- `openspec/schemas/nx-clean-architecture/references/documentation/workspace.md`
- `openspec/schemas/nx-clean-architecture/references/documentation/app-technical.md`
- `openspec/schemas/nx-clean-architecture/references/documentation/app-engineering.md`
- `openspec/schemas/nx-clean-architecture/references/documentation/app-product.md`
- `openspec/schemas/nx-clean-architecture/references/documentation/service-technical.md`
- `openspec/schemas/nx-clean-architecture/references/documentation/service-engineering.md`
- `openspec/schemas/nx-clean-architecture/references/documentation/service-product.md`

Delete:

- `openspec/schemas/nx-clean-architecture/references/architecture/docs.md`

Modify:

- `tests/guidance.test.mjs`
- `tests/install.test.mjs`
- `openspec/schemas/nx-clean-architecture/schema.yaml`
- `openspec/schemas/nx-clean-architecture/references/README.md`
- `openspec/schemas/nx-clean-architecture/references/architecture/monorepo.md`
- `openspec/schemas/nx-clean-architecture/references/architecture/packages.md`
- `openspec/schemas/nx-clean-architecture/references/change-types/bootstrap.md`
- `openspec/schemas/nx-clean-architecture/references/change-types/feature.md`
- `openspec/schemas/nx-clean-architecture/references/change-types/bugfix.md`
- `openspec/schemas/nx-clean-architecture/references/change-types/refactor.md`
- `openspec/schemas/nx-clean-architecture/references/testing/quality-gates.md`
- `openspec/schemas/nx-clean-architecture/README.md`
- `CHANGELOG.md`

---

### Task 1: Fail tests until documentation references move

**Files:**

- Modify: `tests/guidance.test.mjs`
- Modify: `tests/install.test.mjs`
- Test: `tests/guidance.test.mjs`
- Test: `tests/install.test.mjs`

**Interfaces:**

- Consumes: current `architecture/docs.md` assertions and route keys
- Produces: failing assertions for `references/documentation/docs.md`, eight template files, missing `architecture/docs.md`, and `version: 18`

- [ ] **Step 1: Update guidance routes and assertions**

In `tests/guidance.test.mjs`, add `existsSync` to the fs import:

```javascript
import { existsSync, readFileSync } from 'node:fs';
```

Replace the two route keys:

```javascript
  impact: ['architecture/monorepo', 'architecture/packages', 'architecture/design-system', 'architecture/docs', 'architecture/events', 'conventions/dependencies'],
```

with:

```javascript
  impact: ['architecture/monorepo', 'architecture/packages', 'architecture/design-system', 'documentation/docs', 'architecture/events', 'conventions/dependencies'],
```

and:

```javascript
    'architecture/docs', 'architecture/events', 'conventions/typescript', 'conventions/naming', 'conventions/error-handling'],
```

with:

```javascript
    'documentation/docs', 'architecture/events', 'conventions/typescript', 'conventions/naming', 'conventions/error-handling'],
```

Replace:

```javascript
  assert.match(prompts.impact, /references\/architecture\/docs\.md/);
```

```javascript
  assert.match(prompts.design, /references\/architecture\/docs\.md/);
  assert.match(prompts.verification, /references\/architecture\/docs\.md/);
```

with:

```javascript
  assert.match(prompts.impact, /references\/documentation\/docs\.md/);
```

```javascript
  assert.match(prompts.design, /references\/documentation\/docs\.md/);
  assert.match(prompts.verification, /references\/documentation\/docs\.md/);
```

Replace:

```javascript
  const docs = readFileSync(join(root, schema, 'references/architecture/docs.md'), 'utf8');
```

with:

```javascript
  const docs = readFileSync(join(root, schema, 'references/documentation/docs.md'), 'utf8');
  const home = readFileSync(join(root, schema, 'references/documentation/home.md'), 'utf8');
  const workspace = readFileSync(join(root, schema, 'references/documentation/workspace.md'), 'utf8');
  const appTechnical = readFileSync(join(root, schema, 'references/documentation/app-technical.md'), 'utf8');
  const appEngineering = readFileSync(join(root, schema, 'references/documentation/app-engineering.md'), 'utf8');
  const appProduct = readFileSync(join(root, schema, 'references/documentation/app-product.md'), 'utf8');
  const serviceTechnical = readFileSync(join(root, schema, 'references/documentation/service-technical.md'), 'utf8');
  const serviceEngineering = readFileSync(join(root, schema, 'references/documentation/service-engineering.md'), 'utf8');
  const serviceProduct = readFileSync(join(root, schema, 'references/documentation/service-product.md'), 'utf8');
```

Keep project, nav, theme and verification assertions on `docs`. Move template assertions off `docs` onto the matching template variables. After the existing `docs` assertions through `heading filled only with a command, path or name is \`FAILED\``, replace the template-heading block with:

```javascript
  assert.match(docs, /Do not open unused templates/);
  assert.match(docs, /\[home\.md\]\(home\.md\)/);
  assert.match(docs, /\[workspace\.md\]\(workspace\.md\)/);
  assert.match(docs, /\[app-technical\.md\]\(app-technical\.md\)/);
  assert.match(docs, /\[app-engineering\.md\]\(app-engineering\.md\)/);
  assert.match(docs, /\[app-product\.md\]\(app-product\.md\)/);
  assert.match(docs, /\[service-technical\.md\]\(service-technical\.md\)/);
  assert.match(docs, /\[service-engineering\.md\]\(service-engineering\.md\)/);
  assert.match(docs, /\[service-product\.md\]\(service-product\.md\)/);
  assert.doesNotMatch(docs, /# <workspace name>/);
  assert.equal(existsSync(join(root, schema, 'references/architecture/docs.md')), false);
  assert.match(home, /# <workspace name>/);
  assert.match(home, /## Documentation/);
  assert.match(workspace, /## Shared libraries/);
  assert.match(workspace, /## Frontend libraries/);
  assert.match(workspace, /## Backend libraries/);
  assert.match(appTechnical, /# <app-name> technical/);
  assert.match(appTechnical, /## Consumed APIs/);
  assert.match(appEngineering, /# <app-name> engineering/);
  assert.match(appProduct, /# <app-name> product/);
  assert.match(appProduct, /## Main flows/);
  assert.match(serviceTechnical, /# <service-name> technical/);
  assert.match(serviceTechnical, /## HTTP and OpenAPI/);
  assert.match(serviceTechnical, /## Persistence/);
  assert.match(serviceEngineering, /# <service-name> engineering/);
  assert.match(serviceEngineering, /## Contracts/);
  assert.match(serviceProduct, /# <service-name> product/);
  assert.match(serviceProduct, /## Observable behavior/);
```

Keep these on `docs`:

```javascript
  assert.match(docs, /Fill every heading in the matching template/);
  assert.match(docs, /Link the generated OpenAPI document, Storybook and package READMEs/);
  assert.match(docs, /Do not paste those artifacts/);
  assert.match(docs, /heading filled only with a command, path or name is `FAILED`/);
```

Replace:

```javascript
  assert.match(schemaYaml, /^version: 17$/m);
```

with:

```javascript
  assert.match(schemaYaml, /^version: 18$/m);
```

- [ ] **Step 2: Update the install existence check**

In `tests/install.test.mjs`, replace:

```javascript
  assert.equal(existsSync(join(schema, 'references/architecture/docs.md')), true);
```

with:

```javascript
  assert.equal(existsSync(join(schema, 'references/documentation/docs.md')), true);
  assert.equal(existsSync(join(schema, 'references/architecture/docs.md')), false);
```

- [ ] **Step 3: Run the tests and confirm they fail**

Run: `node --test tests/guidance.test.mjs tests/install.test.mjs`

Expected: FAIL. Guidance fails because `references/documentation/docs.md` is missing. Install fails because that file does not exist and `architecture/docs.md` still exists.

Do not create `documentation/` in this task. Do not commit unless the user asks.

---

### Task 2: Add the documentation index and eight templates

**Files:**

- Create: `openspec/schemas/nx-clean-architecture/references/documentation/docs.md`
- Create: `openspec/schemas/nx-clean-architecture/references/documentation/home.md`
- Create: `openspec/schemas/nx-clean-architecture/references/documentation/workspace.md`
- Create: `openspec/schemas/nx-clean-architecture/references/documentation/app-technical.md`
- Create: `openspec/schemas/nx-clean-architecture/references/documentation/app-engineering.md`
- Create: `openspec/schemas/nx-clean-architecture/references/documentation/app-product.md`
- Create: `openspec/schemas/nx-clean-architecture/references/documentation/service-technical.md`
- Create: `openspec/schemas/nx-clean-architecture/references/documentation/service-engineering.md`
- Create: `openspec/schemas/nx-clean-architecture/references/documentation/service-product.md`
- Delete: `openspec/schemas/nx-clean-architecture/references/architecture/docs.md`
- Test: `tests/guidance.test.mjs`
- Test: `tests/install.test.mjs`

**Interfaces:**

- Consumes: current `architecture/docs.md` sections and templates
- Produces: the documentation index and template files later path updates point to

- [ ] **Step 1: Write `documentation/docs.md`**

Create `openspec/schemas/nx-clean-architecture/references/documentation/docs.md` with this content. Keep the current Project, Layout, Theme, First creation, Related artifacts, Tags, When to update and Verification text from `architecture/docs.md`. Replace Content with the table and the unused-template rule.

````markdown
# Workspace documentation

Read when `docs/` is missing or this change may affect Zensical pages.

## Project

Every consumer workspace documents itself in one Zensical Nx project named `docs` with root `docs/`. Do not create `packages/docs`. Do not choose MkDocs, VitePress, Docusaurus or another generator. Python, `uv` and Zensical stay inside `docs/`.

Inspect the workspace first. Cite whether `docs/` exists. If it is missing, create or reuse it in this change, including a backend-only change.

Gitignore `site/`, `.venv/` and other generated Python or Zensical output. `package.json` exists so Nx and pnpm can discover the project. Scripts delegate to `uv` and `zensical`. Nx `serve` runs `zensical serve`. Nx `build` runs `zensical build`. Add `docs` to `pnpm-workspace.yaml`.

## Layout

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

`zensical.toml` sets `docs_dir` to `content` and `site_dir` to `site`. The project root is already `docs/`, so the Zensical default `docs_dir = docs` is forbidden.

Declare navigation as a `nav` list under `[project]`. Each titled entry is an inline table. Do not write `[project.nav]`. That table can build while the sidebar shows `none` and links to titles instead of pages.

```toml
nav = [
  { "Home" = "index.md" },
  { "Workspace" = "workspace/index.md" },
  { "<app-name>" = [
    { "Technical" = "apps/<app-name>/technical/index.md" },
    { "Engineering" = "apps/<app-name>/engineering/index.md" },
    { "Product" = "apps/<app-name>/product/index.md" },
  ] },
  { "<service-name>" = [
    { "Technical" = "microservices/<service-name>/technical/index.md" },
    { "Engineering" = "microservices/<service-name>/engineering/index.md" },
    { "Product" = "microservices/<service-name>/product/index.md" },
  ] },
]
```

When `docs/` is created or reused and `nav` is missing, incomplete, or written as `[project.nav]`, set this list. Home may stay first. Then follow Workspace, each app, and each microservice. Include Technical, Engineering and Product for each app and microservice that has those pages.

## Theme

The site uses the dark scheme as the first-visit default. Zensical names that scheme `slate`. List `slate` first, then `default`, and expose the light and dark toggle. Do not set the light scheme `default` as the initial palette. Do not select the first palette from `prefers-color-scheme`. When `docs/` is created or reused and that default is missing, set it.

```toml
[[project.theme.palette]]
scheme = "slate"
toggle.icon = "lucide/moon"
toggle.name = "Switch to light mode"

[[project.theme.palette]]
scheme = "default"
toggle.icon = "lucide/sun"
toggle.name = "Switch to dark mode"
```

## Content

Write every page in English. Use facts from the workspace under change. Do not copy example project names as if they were discovered. Fill every heading in the matching template. Explain the topic. Do not leave a heading with only a command, a path or a name. Link the generated OpenAPI document, Storybook and package READMEs. Do not paste those artifacts. Keep `nav` aligned with the pages that exist.

When a change creates or updates a Zensical page, read the matching template. Do not open unused templates.

| Page | Path | Template |
| --- | --- | --- |
| Home | `docs/content/index.md` | [home.md](home.md) |
| Workspace | `docs/content/workspace/index.md` | [workspace.md](workspace.md) |
| App technical | `docs/content/apps/<app-name>/technical/index.md` | [app-technical.md](app-technical.md) |
| App engineering | `docs/content/apps/<app-name>/engineering/index.md` | [app-engineering.md](app-engineering.md) |
| App product | `docs/content/apps/<app-name>/product/index.md` | [app-product.md](app-product.md) |
| Service technical | `docs/content/microservices/<service-name>/technical/index.md` | [service-technical.md](service-technical.md) |
| Service engineering | `docs/content/microservices/<service-name>/engineering/index.md` | [service-engineering.md](service-engineering.md) |
| Service product | `docs/content/microservices/<service-name>/product/index.md` | [service-product.md](service-product.md) |

Libraries have no Product section. Document them under `docs/content/workspace/`, or in the Technical section of the app or service that consumes them.

## First creation

When `docs/` is first created, the minimum content is `index.md` and `workspace/`. Add `apps/<app-name>/` or `microservices/<service-name>/` when that project already exists or is created in the same change.

## Related artifacts

Package READMEs stay required. Storybook stays required for `packages/frontend/ui`. OpenAPI stays generated with `@nestjs/swagger`. A technical page may summarize or link that contract, and may link `/docs` for non-production Swagger UI. Those links do not replace the generated OpenAPI contract or the Zensical page. Write Markdown by hand. Do not generate pages from OpenAPI or source code.

## Tags and isolation

`docs` declares `platform:docs`, `type:docs` and `scope:shared`. No application, microservice or library imports `docs`. `docs` imports no application, microservice or library.

## When to update pages

When a change touches an Angular app, a NestJS microservice, shared libraries, the design system or workspace setup, assess whether pages must change. Update the matching pages when observable product behavior, a public contract, setup, or the way a person works in that project changes. A pure internal refactor may leave pages unchanged. Record that decision. Land documentation edits in the same task group as the work that caused them.

## Verification

Verify with `pnpm nx build docs`, or the project's actual `build` target if the workspace named it differently. Confirm the target exists. If `uv`, Python, Zensical or the `build` target is missing, record `BLOCKED`. If the build fails, record `FAILED`. After a successful build, inspect the built sidebar in `docs/site/index.html` or the served site. Labels must be the page or section titles. Each nav link must resolve to a built page. A label of `none`, a link that uses a title instead of a page path, or a missing Workspace, app or microservice entry is `FAILED`. For each created or updated page, confirm the matching template headings exist and that no required heading is empty. A missing heading, an empty heading, or a heading filled only with a command, path or name is `FAILED`. A successful `zensical build` alone does not pass. If pages and navigation were correctly left unchanged, record `NOT_APPLICABLE` with the reason. Do not invent a successful build.
````

Use four-backtick fences in this plan only. The created file uses ordinary three-backtick fences.

- [ ] **Step 2: Write the eight template files**

Create each file under `openspec/schemas/nx-clean-architecture/references/documentation/`.

`home.md`:

````markdown
# Home template

Read when `documentation/docs.md` selects this page.

Path: `docs/content/index.md`

Home points to Workspace and to each app and microservice Product page.

```markdown
# <workspace name>

<One paragraph: what the product is and who uses it.>

## Documentation

- [Workspace](workspace/index.md): monorepo setup, shared packages and design system.
- [<app-name>](apps/<app-name>/product/index.md): <one line on that app>.
- [<service-name>](microservices/<service-name>/product/index.md): <one line on that service>.
```
````

`workspace.md`:

````markdown
# Workspace template

Read when `documentation/docs.md` selects this page.

Path: `docs/content/workspace/index.md`

Workspace may name apps and microservices as consumers and link to their sections. Workspace does not document product behavior.

```markdown
# Workspace

<One paragraph: toolchain and what this monorepo contains.>

## Setup

<Install, run targets and required local tools.>

## Contribution

<How a person changes this repository.>

## Shared libraries

<Each `packages/shared/*` with purpose and public contract. Link the package README.>

## Frontend libraries

<`packages/frontend/*`, the design system and `ui`. Link Storybook for `ui`.>

## Backend libraries

<Each `packages/backend/*`, or state that none exist.>
```
````

`app-technical.md`:

````markdown
# App Technical template

Read when `documentation/docs.md` selects this page.

Path: `docs/content/apps/<app-name>/technical/index.md`

```markdown
# <app-name> technical

## Architecture

<Pages, modules, facades and the libraries this app consumes.>

## Consumed APIs

<HTTP services and generated clients. Link the client README and the microservice Technical page. Do not paste the OpenAPI document.>

## Runtime

<Proxy, session or cookies, localization, and how the SPA is served.>
```
````

`app-engineering.md`:

````markdown
# App Engineering template

Read when `documentation/docs.md` selects this page.

Path: `docs/content/apps/<app-name>/engineering/index.md`

```markdown
# <app-name> engineering

## Setup

<How to serve the app, required environment and ports.>

## Tests

<Unit and e2e commands, and what each suite starts.>

## Contribution

<Typecheck, lint, and where UI work belongs.>
```
````

`app-product.md`:

````markdown
# App Product template

Read when `documentation/docs.md` selects this page.

Path: `docs/content/apps/<app-name>/product/index.md`

```markdown
# <app-name> product

## Sign-in and tenancy

<How a person enters the app and which tenant is active.>

## Main flows

<Each observable user flow in English. Name roles and outcomes. Do not paste UI source strings as the documentation language.>

## Failures

<Rejected actions a person can observe.>
```
````

`service-technical.md`:

````markdown
# Service Technical template

Read when `documentation/docs.md` selects this page.

Path: `docs/content/microservices/<service-name>/technical/index.md`

```markdown
# <service-name> technical

## Architecture

<Modules, public contracts and the persistence boundary.>

## HTTP and OpenAPI

<Runtime routes and where the compiled document is written. Link `/docs` only as non-production Swagger UI. Do not paste the OpenAPI document.>

## Events

<Published and consumed events, or state that the service has none.>

## Persistence

<Database, ORM wiring and owned tables.>
```
````

`service-engineering.md`:

````markdown
# Service Engineering template

Read when `documentation/docs.md` selects this page.

Path: `docs/content/microservices/<service-name>/engineering/index.md`

```markdown
# <service-name> engineering

## Setup

<How to serve the service, `DATABASE_URL` and required local services.>

## Tests

<Unit and integration checks against PostgreSQL.>

## Contracts

<Generate OpenAPI and the Angular client. Do not edit generated sources.>

## Contribution

<Lint, build and module boundaries.>
```
````

`service-product.md`:

````markdown
# Service Product template

Read when `documentation/docs.md` selects this page.

Path: `docs/content/microservices/<service-name>/product/index.md`

```markdown
# <service-name> product

## Observable behavior

<What a client can do through the public API.>

## Auth and tenancy

<How a caller authenticates and which tenant the service uses.>

## Failures

<Rejected requests and what stays unchanged.>
```
````

- [ ] **Step 3: Delete the old architecture index**

Delete `openspec/schemas/nx-clean-architecture/references/architecture/docs.md`.

- [ ] **Step 4: Confirm file assertions pass and routes still fail**

Run: `node --test tests/guidance.test.mjs tests/install.test.mjs`

Expected: FAIL because schema instructions and prompts still say `references/architecture/docs.md`, and `schema.yaml` is still `version: 17`. File-existence and template-file assertions can pass. Guidance still fails on missing `references/documentation/docs.md` in rendered prompts or missing files.

Do not update schema routes in this task. Do not commit unless the user asks.

---

### Task 3: Point every runtime route at the new index and bump revision 18

**Files:**

- Modify: `openspec/schemas/nx-clean-architecture/schema.yaml`
- Modify: `openspec/schemas/nx-clean-architecture/references/README.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/architecture/monorepo.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/architecture/packages.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/change-types/bootstrap.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/change-types/feature.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/change-types/bugfix.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/change-types/refactor.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/testing/quality-gates.md`
- Modify: `openspec/schemas/nx-clean-architecture/README.md`
- Modify: `CHANGELOG.md`
- Test: `tests/guidance.test.mjs`
- Test: `tests/install.test.mjs`

**Interfaces:**

- Consumes: `documentation/docs.md` and the eight templates from Task 2
- Produces: updated routes, schema revision `18`, changelog

- [ ] **Step 1: Update schema instructions**

In `openspec/schemas/nx-clean-architecture/schema.yaml`, replace `version: 17` with `version: 18`.

Replace every `references/architecture/docs.md` with `references/documentation/docs.md`.

After each of those four read instructions, add: `Then read only the templates that index selects for pages this change creates or updates.`

The four sites are proposal, impact, design and verification.

- [ ] **Step 2: Update relative links**

Replace:

| File | Old | New |
| --- | --- | --- |
| `references/README.md` | `architecture/docs.md` | `documentation/docs.md` |
| `references/architecture/monorepo.md` | `[docs.md](docs.md)` | `[docs.md](../documentation/docs.md)` |
| `references/architecture/packages.md` | `[docs.md](docs.md)` | `[docs.md](../documentation/docs.md)` |
| `references/change-types/bootstrap.md` | `[docs.md](../architecture/docs.md)` | `[docs.md](../documentation/docs.md)` |
| `references/change-types/feature.md` | `[docs.md](../architecture/docs.md)` | `[docs.md](../documentation/docs.md)` |
| `references/change-types/bugfix.md` | `[docs.md](../architecture/docs.md)` | `[docs.md](../documentation/docs.md)` |
| `references/change-types/refactor.md` | `[docs.md](../architecture/docs.md)` | `[docs.md](../documentation/docs.md)` |
| `references/testing/quality-gates.md` | `[docs.md](../architecture/docs.md)` | `[docs.md](../documentation/docs.md)` |
| `README.md` | `references/architecture/docs.md` | `references/documentation/docs.md` |

In schema `README.md`, replace all three `references/architecture/docs.md` occurrences.

- [ ] **Step 3: Record the changelog entry**

In `CHANGELOG.md`, replace:

```markdown
Release versions are semantic. The schema YAML `version` is an independent integer revision. This tree uses schema revision `17`.

## Unreleased

- Align `nx-clean-architecture` with schema revision `17`.
```

with:

```markdown
Release versions are semantic. The schema YAML `version` is an independent integer revision. This tree uses schema revision `18`.

## Unreleased

- Align `nx-clean-architecture` with schema revision `18`. Workspace documentation guidance moves to `references/documentation/`. `docs.md` is the index. Home, Workspace, Technical, Engineering and Product templates live in sibling files. Agents read the index, then only the templates for pages the current change creates or updates. `references/architecture/docs.md` is removed. Approval gates, the eight-artifact graph, checker and archive wrapper are unchanged.
- Align `nx-clean-architecture` with schema revision `17`.
```

Keep the rest of the revision `17` bullet unchanged.

- [ ] **Step 4: Confirm no runtime path still points at the old file**

Run:

```sh
rg "architecture/docs\\.md" openspec/schemas/nx-clean-architecture tests
```

Expected: no matches.

- [ ] **Step 5: Run the full local checks**

Run:

```sh
node --test
openspec schema validate nx-clean-architecture
python3 -c "import os; print(os.path.realpath('schemas/nx-clean-architecture'))"
```

Expected: all tests pass. Schema validation succeeds. The realpath ends with `openspec/schemas/nx-clean-architecture`.

Do not rewrite NEXUS. Do not commit unless the user asks.

---

## Spec coverage

| Spec requirement | Task |
| --- | --- |
| `references/documentation/` with index and eight templates | Task 2 |
| Delete `architecture/docs.md` | Task 2 |
| Path updates and selective template reads | Task 3 |
| Tests, version `18`, changelog | Task 1 and Task 3 |
| NEXUS unchanged | Global Constraints |
