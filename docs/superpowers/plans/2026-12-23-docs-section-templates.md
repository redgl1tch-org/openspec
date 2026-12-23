# Documentation section templates Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Teach `nx-clean-architecture` how to write each Zensical page type with required headings, complete explanations, and links to OpenAPI, Storybook and package READMEs.

**Architecture:** Keep project, layout, nav, theme, tags and isolation rules in `references/architecture/docs.md`. Replace the one-line Content bullets with shared writing rules and eight Markdown templates. Verification fails a missing heading, an empty heading, or a heading filled only with a command, path or name. Bump schema revision `16` to `17`. Do not rewrite NEXUS pages.

**Tech Stack:** OpenSpec schema YAML and Markdown references, Node.js `node --test`. Consumer workspaces keep Zensical under `docs/`.

## Global Constraints

- Templates live in `openspec/schemas/nx-clean-architecture/references/architecture/docs.md`. `schemas/nx-clean-architecture` is a symlink to that folder. Do not replace the symlink with a copy.
- Page types are Home, Workspace, app Technical, app Engineering, app Product, microservice Technical, microservice Engineering and microservice Product.
- Each template has required headings and one sentence of what belongs under each heading.
- Each heading is filled with facts from the workspace. A heading that only lists names or commands fails.
- Link OpenAPI, Storybook and package READMEs. Do not copy those artifacts into the page.
- Every page stays English. Product pages name roles and outcomes. They do not paste UI source strings as the documentation language.
- Libraries still have no Product section.
- Do not rewrite `/Users/rjlopez/nexus/docs` pages.
- Do not change Zensical project layout, nav format, theme, tags or isolation.
- Do not add a second docs reference file or copy-paste template files for agents to drop into a workspace.
- Do not change `bin/check-change.mjs`, `bin/archive-change.mjs` or `install.sh`.
- Keep approval gates, the eight-artifact graph, checker and archive wrapper unchanged.
- Leave `tests/acceptance.md` and `docs/validation/nx-clean-architecture.md` unchanged.
- Do not re-run AC-001 through AC-010.
- Do not tag, publish or deploy.
- Do not commit unless the user asks.
- Spec: `docs/superpowers/specs/2026-12-23-docs-section-templates-design.md`.

## File map

Modify:

- `tests/guidance.test.mjs`
- `openspec/schemas/nx-clean-architecture/references/architecture/docs.md`
- `openspec/schemas/nx-clean-architecture/references/testing/quality-gates.md`
- `openspec/schemas/nx-clean-architecture/templates/verification.md`
- `openspec/schemas/nx-clean-architecture/schema.yaml`
- `CHANGELOG.md`

Leave unchanged:

- `schemas/nx-clean-architecture` symlink target behavior
- `openspec/schemas/nx-clean-architecture/schema.yaml` artifact graph and instructions, except `version`
- `openspec/schemas/nx-clean-architecture/references/change-types/*.md`
- `openspec/schemas/nx-clean-architecture/README.md`
- `openspec/schemas/nx-clean-architecture/bin/check-change.mjs`
- `openspec/schemas/nx-clean-architecture/bin/archive-change.mjs`
- `install.sh`
- NEXUS

---

### Task 1: Fail guidance tests until page templates exist

**Files:**

- Modify: `tests/guidance.test.mjs`
- Test: `tests/guidance.test.mjs`

**Interfaces:**

- Consumes: current `docs.md`, `quality-gates.md` and `schema.yaml` assertions in `tests/guidance.test.mjs`
- Produces: failing assertions that later tasks satisfy: eight template titles or distinctive headings, shared heading and link rules, empty-heading failure, quality-gate heading check, `version: 17`

- [ ] **Step 1: Add the failing assertions**

In `tests/guidance.test.mjs`, after:

```javascript
  assert.match(docs, /A successful `zensical build` alone does not pass/);
```

insert:

```javascript
  assert.match(docs, /Fill every heading in the matching template/);
  assert.match(docs, /Link the generated OpenAPI document, Storybook and package READMEs/);
  assert.match(docs, /Do not paste those artifacts/);
  assert.match(docs, /# <workspace name>/);
  assert.match(docs, /## Documentation/);
  assert.match(docs, /## Shared libraries/);
  assert.match(docs, /## Frontend libraries/);
  assert.match(docs, /## Backend libraries/);
  assert.match(docs, /# <app-name> technical/);
  assert.match(docs, /## Consumed APIs/);
  assert.match(docs, /# <service-name> technical/);
  assert.match(docs, /## HTTP and OpenAPI/);
  assert.match(docs, /## Persistence/);
  assert.match(docs, /# <app-name> engineering/);
  assert.match(docs, /# <service-name> engineering/);
  assert.match(docs, /## Contracts/);
  assert.match(docs, /# <app-name> product/);
  assert.match(docs, /## Main flows/);
  assert.match(docs, /# <service-name> product/);
  assert.match(docs, /## Observable behavior/);
  assert.match(docs, /heading filled only with a command, path or name is `FAILED`/);
```

After:

```javascript
  assert.match(qualityGates, /successful docs build alone is not PASSED/);
```

insert:

```javascript
  assert.match(qualityGates, /template headings/);
```

Replace:

```javascript
  assert.match(schemaYaml, /^version: 16$/m);
```

with:

```javascript
  assert.match(schemaYaml, /^version: 17$/m);
```

- [ ] **Step 2: Run the guidance test and confirm it fails**

Run: `node --test tests/guidance.test.mjs`

Expected: FAIL. The new `docs.md`, `quality-gates.md` and `version: 17` assertions fail. Existing nav, slate and `packages/docs` assertions still pass.

Do not edit `docs.md` in this task. Do not commit unless the user asks.

---

### Task 2: Add shared writing rules and the eight page templates

**Files:**

- Modify: `openspec/schemas/nx-clean-architecture/references/architecture/docs.md`
- Test: `tests/guidance.test.mjs`

**Interfaces:**

- Consumes: failing template assertions from Task 1
- Produces: `docs.md` Content templates and heading verification that later verification-file and quality-gate tasks point to

- [ ] **Step 1: Replace the Content section**

In `openspec/schemas/nx-clean-architecture/references/architecture/docs.md`, replace:

```markdown
## Content

Write every page in English.

- `docs/content/index.md`: site home. Point to workspace, apps and microservices.
- `docs/content/workspace/`: monorepo setup, contribution, `packages/shared/*`, `packages/frontend/*`, `packages/backend/*`, design system and `packages/frontend/ui`.
- `docs/content/apps/<app-name>/technical/`, `engineering/` and `product/`: architecture and consumed APIs; setup, tests and contribution; usage of that app.
- `docs/content/microservices/<service-name>/technical/`, `engineering/` and `product/`: architecture, HTTP/OpenAPI, events and persistence; setup, tests and contribution; observable service behavior.

Libraries have no product section. Document them under `docs/content/workspace/`, or in the technical section of the app or service that consumes them. Keep `nav` aligned with those pages.
```

with:

````markdown
## Content

Write every page in English. Use facts from the workspace under change. Do not copy example project names as if they were discovered. Fill every heading in the matching template. Explain the topic. Do not leave a heading with only a command, a path or a name. Link the generated OpenAPI document, Storybook and package READMEs. Do not paste those artifacts. Keep `nav` aligned with the pages that exist.

When a change creates or updates a Zensical page, that page follows the matching template below.

### Home

Path: `docs/content/index.md`

```markdown
# <workspace name>

<One paragraph: what the product is and who uses it.>

## Documentation

- [Workspace](workspace/index.md): monorepo setup, shared packages and design system.
- [<app-name>](apps/<app-name>/product/index.md): <one line on that app>.
- [<service-name>](microservices/<service-name>/product/index.md): <one line on that service>.
```

Home points to Workspace and to each app and microservice Product page.

### Workspace

Path: `docs/content/workspace/index.md`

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

Workspace may name apps and microservices as consumers and link to their sections. Workspace does not document product behavior.

### App Technical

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

### Microservice Technical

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

### App Engineering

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

### Microservice Engineering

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

### App Product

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

### Microservice Product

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

Libraries have no Product section. Document them under `docs/content/workspace/`, or in the Technical section of the app or service that consumes them.
````

Use four-backtick fences in this plan only where needed. The created `docs.md` uses ordinary three-backtick fences around each page template.

- [ ] **Step 2: Extend Verification**

In the same file, replace:

```markdown
Verify with `pnpm nx build docs`, or the project's actual `build` target if the workspace named it differently. Confirm the target exists. If `uv`, Python, Zensical or the `build` target is missing, record `BLOCKED`. If the build fails, record `FAILED`. After a successful build, inspect the built sidebar in `docs/site/index.html` or the served site. Labels must be the page or section titles. Each nav link must resolve to a built page. A label of `none`, a link that uses a title instead of a page path, or a missing Workspace, app or microservice entry is `FAILED`. A successful `zensical build` alone does not pass. If pages and navigation were correctly left unchanged, record `NOT_APPLICABLE` with the reason. Do not invent a successful build.
```

with:

```markdown
Verify with `pnpm nx build docs`, or the project's actual `build` target if the workspace named it differently. Confirm the target exists. If `uv`, Python, Zensical or the `build` target is missing, record `BLOCKED`. If the build fails, record `FAILED`. After a successful build, inspect the built sidebar in `docs/site/index.html` or the served site. Labels must be the page or section titles. Each nav link must resolve to a built page. A label of `none`, a link that uses a title instead of a page path, or a missing Workspace, app or microservice entry is `FAILED`. For each created or updated page, confirm the matching template headings exist and that no required heading is empty. A missing heading, an empty heading, or a heading filled only with a command, path or name is `FAILED`. A successful `zensical build` alone does not pass. If pages and navigation were correctly left unchanged, record `NOT_APPLICABLE` with the reason. Do not invent a successful build.
```

- [ ] **Step 3: Confirm template assertions pass and version still fails**

Run: `node --test tests/guidance.test.mjs`

Expected: FAIL only because `quality-gates.md` still lacks `template headings` and `schema.yaml` is still `version: 16`. All new `docs.md` assertions pass.

Do not commit unless the user asks.

---

### Task 3: Point verification files at the heading rules and bump revision 17

**Files:**

- Modify: `openspec/schemas/nx-clean-architecture/references/testing/quality-gates.md`
- Modify: `openspec/schemas/nx-clean-architecture/templates/verification.md`
- Modify: `openspec/schemas/nx-clean-architecture/schema.yaml`
- Modify: `CHANGELOG.md`
- Test: `tests/guidance.test.mjs`

**Interfaces:**

- Consumes: heading failure rules in `docs.md` from Task 2
- Produces: quality-gate and verification-template wording, schema revision `17`, changelog entry

- [ ] **Step 1: Update quality gates**

In `openspec/schemas/nx-clean-architecture/references/testing/quality-gates.md`, replace:

```markdown
When this change creates `docs/` or updates Zensical pages, run `pnpm nx build docs`, or the project's actual `build` target. Confirm the built sidebar labels and that each nav link resolves to a built page. Follow [docs.md](../architecture/docs.md) for BLOCKED, FAILED and NOT_APPLICABLE recording. A successful docs build alone is not PASSED.
```

with:

```markdown
When this change creates `docs/` or updates Zensical pages, run `pnpm nx build docs`, or the project's actual `build` target. Confirm the built sidebar labels and that each nav link resolves to a built page. Confirm each created or updated page has its template headings and that no required heading is empty. Follow [docs.md](../architecture/docs.md) for BLOCKED, FAILED and NOT_APPLICABLE recording. A successful docs build alone is not PASSED.
```

- [ ] **Step 2: Update the verification template comment**

In `openspec/schemas/nx-clean-architecture/templates/verification.md`, replace:

```markdown
<!-- When docs/ is created or pages change, include a docs build check that starts at PENDING, name the docs/content/ paths, and confirm sidebar labels and nav links. -->
```

with:

```markdown
<!-- When docs/ is created or pages change, include a docs build check that starts at PENDING, name the docs/content/ paths, confirm sidebar labels and nav links, and confirm template headings. -->
```

- [ ] **Step 3: Bump schema revision**

In `openspec/schemas/nx-clean-architecture/schema.yaml`, replace:

```yaml
version: 16
```

with:

```yaml
version: 17
```

- [ ] **Step 4: Record the changelog entry**

In `CHANGELOG.md`, replace:

```markdown
Release versions are semantic. The schema YAML `version` is an independent integer revision. This tree uses schema revision `16`.

## Unreleased

- Align `nx-clean-architecture` with schema revision `16`.
```

with:

```markdown
Release versions are semantic. The schema YAML `version` is an independent integer revision. This tree uses schema revision `17`.

## Unreleased

- Align `nx-clean-architecture` with schema revision `17`. `references/architecture/docs.md` gives Home, Workspace, Technical, Engineering and Product page templates with required headings. Each heading is filled with workspace facts. Pages link OpenAPI, Storybook and package READMEs instead of copying them. Docs verification fails a missing heading, an empty heading, or a heading filled only with a command, path or name. Approval gates, the eight-artifact graph, checker and archive wrapper are unchanged.
- Align `nx-clean-architecture` with schema revision `16`.
```

Keep the rest of the revision `16` bullet unchanged.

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
| Templates in `docs.md` | Task 2 |
| Eight page types and required headings | Task 2 |
| Shared writing rules, complete headings, links | Task 2 |
| Heading verification FAILED cases | Task 2 and Task 3 |
| Quality gates and verification template | Task 3 |
| Schema revision `17`, tests, changelog | Task 1 and Task 3 |
| NEXUS, checker, archive wrapper, install.sh unchanged | Global Constraints |
