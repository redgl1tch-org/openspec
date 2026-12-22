# NestJS Swagger runtime endpoint Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Teach `nx-clean-architecture` that every NestJS microservice serves Swagger UI at `/docs` and OpenAPI JSON at `/docs-json` outside production.

**Architecture:** Put the runtime rule in `references/architecture/microservices.md`. Point bootstrap, the Nest post-generate checklist, backend verification and Zensical technical pages at that rule. Bump schema revision `9` to `10`. Keep compiled OpenAPI generation for Angular clients unchanged. Do not scaffold a NestJS service in this repository.

**Tech Stack:** OpenSpec schema YAML and Markdown references, Node.js `node --test`. Consumer services use `@nestjs/swagger` and `SwaggerModule.setup('docs', …)`.

## Global Constraints

- Swagger UI is `/docs`. OpenAPI JSON is `/docs-json`.
- Mount both routes when `NODE_ENV` is not `production`, including when `NODE_ENV` is unset.
- When `NODE_ENV` is `production`, do not call `SwaggerModule.setup`. `GET /docs` and `GET /docs-json` return 404.
- Mount Swagger in `main.ts`, after the Nest app is created and before `listen`. Use `SwaggerModule.setup('docs', …)`.
- If the service uses `setGlobalPrefix`, mount Swagger outside that prefix so the paths stay `/docs` and `/docs-json`.
- Serve the same OpenAPI document the service already generates for clients. Do not add `/docs` to business controllers or to the service OpenAPI paths.
- A change that touches a NestJS service mounts these routes when they are missing. Do not require a separate bootstrap change.
- `references/architecture/microservices.md` owns the runtime rule.
- `references/architecture/packages.md` stays the owner of OpenAPI and client generation.
- Edit only `openspec/schemas/nx-clean-architecture/`. `schemas/nx-clean-architecture` is a symlink to that folder. Do not replace the symlink with a copy.
- Do not copy the runtime rule into `schema.yaml` instructions, the schema README, `examples/config.yaml`, `presets/nx-clean-architecture.yaml` or `tests/acceptance.md`.
- Keep the eight-artifact graph, approval gates, checker and archive wrapper unchanged.
- Do not change `bin/check-change.mjs`, `bin/archive-change.mjs` or `install.sh`.
- Do not re-run AC-001 through AC-010.
- Do not tag, publish or deploy.
- Do not commit unless the user asks.
- Spec: `docs/superpowers/specs/2026-12-22-nest-swagger-endpoint-design.md`.

## File map

Modify:
- `tests/guidance.test.mjs`
- `openspec/schemas/nx-clean-architecture/references/architecture/microservices.md`
- `openspec/schemas/nx-clean-architecture/references/change-types/bootstrap.md`
- `openspec/schemas/nx-clean-architecture/references/architecture/monorepo.md`
- `openspec/schemas/nx-clean-architecture/references/testing/backend.md`
- `openspec/schemas/nx-clean-architecture/references/architecture/docs.md`
- `openspec/schemas/nx-clean-architecture/schema.yaml`
- `CHANGELOG.md`

Leave unchanged:
- `schemas/nx-clean-architecture` symlink target behavior
- `openspec/schemas/nx-clean-architecture/references/architecture/packages.md`
- `openspec/schemas/nx-clean-architecture/schema.yaml` instructions
- `openspec/schemas/nx-clean-architecture/README.md`
- `examples/config.yaml`
- `presets/nx-clean-architecture.yaml`
- `tests/acceptance.md`
- `tests/install.test.mjs`
- `install.sh`
- `openspec/schemas/nx-clean-architecture/bin/check-change.mjs`
- `openspec/schemas/nx-clean-architecture/bin/archive-change.mjs`

---

### Task 1: Fail guidance tests until Swagger runtime routes are documented

**Files:**
- Modify: `tests/guidance.test.mjs`
- Test: `tests/guidance.test.mjs`

**Interfaces:**
- Consumes: current `consumer()` helper and installed schema copies under the temp workspace
- Produces: failing assertions that later tasks satisfy: `/docs` and `/docs-json` in `microservices.md`, bootstrap Swagger mount, monorepo checklist item, backend HTTP checks, docs technical-page link, schema `version: 10`

- [ ] **Step 1: Write the failing guidance assertions**

In `tests/guidance.test.mjs`, after:

```javascript
  assert.match(microservices, /@nestjs\/swagger/);
```

add:

```javascript
  assert.match(microservices, /\/docs-json/);
  assert.match(microservices, /SwaggerModule\.setup\('docs'/);
  assert.match(microservices, /NODE_ENV/);
  assert.match(microservices, /setGlobalPrefix/);
  const bootstrap = readFileSync(join(root, schema, 'references/change-types/bootstrap.md'), 'utf8');
  assert.match(bootstrap, /\/docs/);
  assert.match(bootstrap, /\/docs-json/);
```

After:

```javascript
  assert.match(monorepo, /Post-generate checklist/);
```

add:

```javascript
  assert.match(monorepo, /\/docs-json/);
  assert.match(monorepo, /outside production/);
```

After:

```javascript
  assert.match(backend, /PostgreSQL/);
```

add:

```javascript
  assert.match(backend, /\/docs-json/);
  assert.match(backend, /NODE_ENV=production/);
  assert.match(backend, /404/);
```

After:

```javascript
  assert.match(docs, /Do not create `packages\/docs`/);
```

add:

```javascript
  assert.match(docs, /may link `\/docs`/);
  assert.match(docs, /non-production/);
```

After:

```javascript
  assert.match(microservices, /forRootAsync/);
```

add:

```javascript
  const schemaYaml = readFileSync(join(root, schema, 'schema.yaml'), 'utf8');
  assert.match(schemaYaml, /^version: 10$/m);
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `node --test tests/guidance.test.mjs`

Expected: FAIL. `guidance.test.mjs` fails because `microservices.md` does not mention `/docs-json` or `SwaggerModule.setup('docs'`.

- [ ] **Step 3: Stop without implementing guidance yet**

Do not edit schema files in this task. Do not commit unless the user asks.

---

### Task 2: Add the runtime Swagger rule to microservices guidance

**Files:**
- Modify: `openspec/schemas/nx-clean-architecture/references/architecture/microservices.md`
- Test: `tests/guidance.test.mjs`

**Interfaces:**
- Consumes: approved runtime paths, environment rule, mount point and global-prefix rule
- Produces: `microservices.md` as the owner of `/docs` and `/docs-json` that bootstrap, monorepo, backend tests and docs pages follow

- [ ] **Step 1: Add the runtime bullets under HTTP and OpenAPI**

In `openspec/schemas/nx-clean-architecture/references/architecture/microservices.md`, replace:

```markdown
- Generate OpenAPI from NestJS with `@nestjs/swagger`. If generation cannot resolve a workspace package, register that package path for the generator. Prefer a compiled Nest entry for generation over ad-hoc `tsx`. Verify compatibility before regenerating Angular clients with `ng-openapi`. Never export DTO classes to the frontend. Follow [packages.md](packages.md).
```

with:

```markdown
- Generate OpenAPI from NestJS with `@nestjs/swagger`. If generation cannot resolve a workspace package, register that package path for the generator. Prefer a compiled Nest entry for generation over ad-hoc `tsx`. Verify compatibility before regenerating Angular clients with `ng-openapi`. Never export DTO classes to the frontend. Follow [packages.md](packages.md).
- Outside production, serve Swagger UI at `/docs` and the OpenAPI JSON at `/docs-json`. Mount them in `main.ts` with `SwaggerModule.setup('docs', …)` after the Nest app is created and before `listen`. Treat unset `NODE_ENV` as non-production. When `NODE_ENV` is `production`, do not call `SwaggerModule.setup`; `GET /docs` and `GET /docs-json` return 404. If the service uses `setGlobalPrefix`, mount Swagger outside that prefix so the paths stay `/docs` and `/docs-json`. Serve the same OpenAPI document generated for clients. Runtime Swagger does not replace the compiled generation target. Do not add `/docs` to a module controller or to the service OpenAPI paths.
- A change that touches a NestJS service mounts these routes when they are missing. Do not require a separate bootstrap change.
```

- [ ] **Step 2: Confirm the owner file matches the new assertions and later files still fail**

Run: `node --test tests/guidance.test.mjs`

Expected: FAIL. Assertions against `microservices.md` for `/docs-json` and `SwaggerModule.setup('docs'` pass. The test still fails because `bootstrap.md`, `monorepo.md`, `backend.md`, `docs.md` or `schema.yaml` `version: 10` is missing.

- [ ] **Step 3: Stop without committing unless the user asks**

---

### Task 3: Point bootstrap, monorepo, backend tests and docs pages at the runtime rule

**Files:**
- Modify: `openspec/schemas/nx-clean-architecture/references/change-types/bootstrap.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/architecture/monorepo.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/testing/backend.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/architecture/docs.md`
- Test: `tests/guidance.test.mjs`

**Interfaces:**
- Consumes: runtime rule from Task 2 in `microservices.md`
- Produces: bootstrap, checklist, backend verification and Zensical technical-page guidance that name `/docs` and `/docs-json`

- [ ] **Step 1: Require the Swagger mount when bootstrapping a NestJS service**

In `openspec/schemas/nx-clean-architecture/references/change-types/bootstrap.md`, replace:

```markdown
When this change creates a NestJS service, put service-wide MikroORM wiring under `src/core/persistence/` with `forRootAsync` and runtime env, generate OpenAPI with `@nestjs/swagger` through a compiled entry, and add Testcontainers integration against PostgreSQL. Follow `references/architecture/microservices.md` and `references/architecture/packages.md`.
```

with:

```markdown
When this change creates a NestJS service, put service-wide MikroORM wiring under `src/core/persistence/` with `forRootAsync` and runtime env, generate OpenAPI with `@nestjs/swagger` through a compiled entry, mount Swagger UI at `/docs` and OpenAPI JSON at `/docs-json` in `main.ts` outside production, and add Testcontainers integration against PostgreSQL. Follow `references/architecture/microservices.md` and `references/architecture/packages.md`.
```

- [ ] **Step 2: Add the Nest post-generate checklist item**

In `openspec/schemas/nx-clean-architecture/references/architecture/monorepo.md`, after:

```markdown
6. Automate OpenAPI + `ng-openapi` generation without editing generated client sources. Follow [packages.md](packages.md).
```

add:

```markdown
7. Mount Swagger UI at `/docs` and OpenAPI JSON at `/docs-json` outside production. Follow [microservices.md](microservices.md).
```

- [ ] **Step 3: Add backend HTTP checks for the runtime routes**

In `openspec/schemas/nx-clean-architecture/references/testing/backend.md`, after:

```markdown
- Supertest: send valid and invalid HTTP requests. Compare validation, status, error mapping and response shape to the OpenAPI contract. Check compatibility with existing consumers.
```

add:

```markdown
- Swagger runtime: with Supertest against the Nest app, assert that `GET /docs` serves the UI and `GET /docs-json` returns the OpenAPI document when `NODE_ENV` is not `production`. Assert that both routes return 404 when `NODE_ENV=production`. Follow [microservices.md](../architecture/microservices.md).
```

- [ ] **Step 4: Allow a technical page to link non-production Swagger UI**

In `openspec/schemas/nx-clean-architecture/references/architecture/docs.md`, replace:

```markdown
Package READMEs stay required. Storybook stays required for `packages/frontend/ui`. OpenAPI stays generated with `@nestjs/swagger`. A technical page may summarize or link that contract. It does not replace it. Write Markdown by hand. Do not generate pages from OpenAPI or source code.
```

with:

```markdown
Package READMEs stay required. Storybook stays required for `packages/frontend/ui`. OpenAPI stays generated with `@nestjs/swagger`. A technical page may summarize or link that contract, and may link `/docs` for non-production Swagger UI. Those links do not replace the generated OpenAPI contract or the Zensical page. Write Markdown by hand. Do not generate pages from OpenAPI or source code.
```

- [ ] **Step 5: Confirm guidance assertions pass except schema revision**

Run: `node --test tests/guidance.test.mjs`

Expected: FAIL only because `schema.yaml` is still `version: 9`. Assertions for `microservices.md`, `bootstrap.md`, `monorepo.md`, `backend.md` and `docs.md` pass.

- [ ] **Step 6: Stop without committing unless the user asks**

---

### Task 4: Bump schema revision 10 and record the changelog

**Files:**
- Modify: `openspec/schemas/nx-clean-architecture/schema.yaml`
- Modify: `CHANGELOG.md`
- Test: `tests/guidance.test.mjs`

**Interfaces:**
- Consumes: completed guidance edits from Tasks 2 and 3
- Produces: schema revision `10` and changelog text for the Swagger runtime endpoint

- [ ] **Step 1: Bump the schema version**

In `openspec/schemas/nx-clean-architecture/schema.yaml`, replace:

```yaml
version: 9
```

with:

```yaml
version: 10
```

Do not change schema instructions.

- [ ] **Step 2: Record revision 10 in the changelog**

In `CHANGELOG.md`, replace:

```markdown
Release versions are semantic. The schema YAML `version` is an independent integer revision. This tree uses schema revision `9`.
```

with:

```markdown
Release versions are semantic. The schema YAML `version` is an independent integer revision. This tree uses schema revision `10`.
```

Add this bullet at the top of Unreleased, above the revision `9` bullet:

```markdown
- Align `nx-clean-architecture` with schema revision `10`. NestJS microservices serve Swagger UI at `/docs` and OpenAPI JSON at `/docs-json` outside production. Production does not mount those routes. Compiled OpenAPI generation for Angular clients is unchanged.
```

- [ ] **Step 3: Run the distribution suite**

Run:

```sh
node --test
openspec schema validate nx-clean-architecture --json
git tag -l
```

Expected: all tests pass, schema valid with no issues, no new tag. `tests/guidance.test.mjs` sees `/docs-json`, `SwaggerModule.setup('docs'`, the bootstrap mount, the monorepo checklist, the backend 404 check and `version: 10`.

- [ ] **Step 4: Confirm the symlink still points at the canonical schema**

Run: `python3 -c "import os; print(os.path.realpath('schemas/nx-clean-architecture'))"`

Expected: path ends with `openspec/schemas/nx-clean-architecture`.

- [ ] **Step 5: Stop without tagging**

Report schema revision `10`, the `/docs` runtime rule, and the test result. Do not scaffold a NestJS service in this repository. Do not re-run AC-001 through AC-010. Do not tag, publish, deploy or commit unless the user asks.
