# OpenAPI module tags Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Teach `nx-clean-architecture` that generated OpenAPI and Swagger UI group HTTP operations by Nest module folder tag.

**Architecture:** Put the tag rule in `references/architecture/microservices.md`. Point bootstrap, the Nest post-generate checklist and backend verification at that rule. Bump schema revision `18` to `19`. Keep `ng-openapi` client generation unchanged. Do not scaffold a NestJS service in this repository.

**Tech Stack:** OpenSpec schema YAML and Markdown references, Node.js `node --test`. Consumer services use `@nestjs/swagger` `@ApiTags('<module>')` with the kebab-case module folder name.

## Global Constraints

- One OpenAPI tag per HTTP operation. The tag is the kebab-case name of the module folder that owns the controller.
- Tag values are the exact folder names, such as `auth` and `organizations`. Keep the identifier in English kebab-case, matching `modules/<module>/`.
- Put `@ApiTags('<module>')` on the Nest controller class. Request and response OpenAPI metadata stays in the DTO file.
- One controller exposes one endpoint and declares exactly one module tag.
- Compiled OpenAPI generation and runtime `/docs-json` use the same tags, because they serve the same document.
- `/docs` groups by those tags. Do not add `/docs` or `/docs-json` as tagged business operations.
- Do not change `ng-openapi` generation, client layout or generated sources because of module tags.
- A change that touches a NestJS service adds missing module tags when they are absent.
- `references/architecture/microservices.md` owns the tag rule.
- `references/architecture/packages.md` stays the owner of compiled OpenAPI generation and `ng-openapi`.
- Edit only `openspec/schemas/nx-clean-architecture/`. `schemas/nx-clean-architecture` is a symlink to that folder. Do not replace the symlink with a copy.
- Do not copy the tag rule into `schema.yaml` instructions, the schema README, `examples/config.yaml`, `presets/nx-clean-architecture.yaml` or `tests/acceptance.md`.
- Keep the eight-artifact graph, approval gates, checker and archive wrapper unchanged.
- Do not change `bin/check-change.mjs`, `bin/archive-change.mjs` or `install.sh`.
- Do not re-run AC-001 through AC-010.
- Do not tag, publish or deploy.
- Do not commit unless the user asks.
- Spec: `docs/superpowers/specs/2026-12-23-openapi-module-tags-design.md`.

## File map

Modify:
- `tests/guidance.test.mjs`
- `openspec/schemas/nx-clean-architecture/references/architecture/microservices.md`
- `openspec/schemas/nx-clean-architecture/references/change-types/bootstrap.md`
- `openspec/schemas/nx-clean-architecture/references/architecture/monorepo.md`
- `openspec/schemas/nx-clean-architecture/references/testing/backend.md`
- `openspec/schemas/nx-clean-architecture/schema.yaml`
- `CHANGELOG.md`

Leave unchanged:
- `schemas/nx-clean-architecture` symlink target behavior
- `openspec/schemas/nx-clean-architecture/references/architecture/packages.md`
- `openspec/schemas/nx-clean-architecture/references/documentation/docs.md`
- `openspec/schemas/nx-clean-architecture/references/documentation/service-technical.md`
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

### Task 1: Fail guidance tests until module tags are documented

**Files:**
- Modify: `tests/guidance.test.mjs`
- Test: `tests/guidance.test.mjs`

**Interfaces:**
- Consumes: current `consumer()` helper and installed schema copies under the temp workspace
- Produces: failing assertions that later tasks satisfy: `@ApiTags` and module-folder tags in `microservices.md`, bootstrap and monorepo pointers, backend tag check, schema `version: 19`

- [ ] **Step 1: Write the failing guidance assertions**

In `tests/guidance.test.mjs`, after:

```javascript
  assert.match(microservices, /setGlobalPrefix/);
```

add:

```javascript
  assert.match(microservices, /@ApiTags\('<module>'\)/);
  assert.match(microservices, /auth/);
  assert.match(microservices, /organizations/);
```

After:

```javascript
  assert.match(bootstrap, /\/docs/);
  assert.match(bootstrap, /microservices\.md/);
```

add:

```javascript
  assert.match(bootstrap, /module tags/);
```

After:

```javascript
  assert.match(backend, /404/);
```

add:

```javascript
  assert.match(backend, /module tags/i);
  assert.match(backend, /\["auth"\]/);
  assert.match(backend, /\["organizations"\]/);
```

After:

```javascript
  assert.match(monorepo, /outside production/);
```

add:

```javascript
  assert.match(monorepo, /module folder/);
```

Replace:

```javascript
  assert.match(schemaYaml, /^version: 18$/m);
```

with:

```javascript
  assert.match(schemaYaml, /^version: 19$/m);
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `node --test tests/guidance.test.mjs`

Expected: FAIL. `guidance.test.mjs` fails because `microservices.md` does not mention `@ApiTags('<module>')`.

- [ ] **Step 3: Stop without implementing guidance yet**

Do not edit schema files in this task. Do not commit unless the user asks.

---

### Task 2: Add the module-tag rule to microservices guidance

**Files:**
- Modify: `openspec/schemas/nx-clean-architecture/references/architecture/microservices.md`
- Test: `tests/guidance.test.mjs`

**Interfaces:**
- Consumes: approved tag value, controller decorator, DTO metadata split and existing-service rule
- Produces: `microservices.md` as the owner of `@ApiTags('<module>')` that bootstrap, monorepo and backend tests follow

- [ ] **Step 1: Put `@ApiTags` on the controller and keep DTO metadata in the DTO file**

In `openspec/schemas/nx-clean-architecture/references/architecture/microservices.md`, replace:

```markdown
- Each HTTP operation has exactly two implementation files. One controller exposes one endpoint and invokes one use case. Convert inputs and map results without business logic or repository access. Keep request and response DTOs, `class-validator`, optional `class-transformer` transformations and OpenAPI metadata in the DTO file.
- Generate OpenAPI from NestJS with `@nestjs/swagger`. Follow [packages.md](packages.md) for compiled generation and client pitfalls. Never export DTO classes to the frontend.
```

with:

```markdown
- Each HTTP operation has exactly two implementation files. One controller exposes one endpoint and invokes one use case. Convert inputs and map results without business logic or repository access. Keep request and response DTOs, `class-validator`, optional `class-transformer` transformations and request or response OpenAPI metadata in the DTO file. Put `@ApiTags('<module>')` on the controller class. The tag is the kebab-case folder name under `modules/<module>/`, such as `auth` or `organizations`. Each controller declares exactly one module tag.
- Generate OpenAPI from NestJS with `@nestjs/swagger`. Follow [packages.md](packages.md) for compiled generation and client pitfalls. Never export DTO classes to the frontend. Compiled generation and `/docs-json` use the same module tags. `/docs` groups operations by those tags. Do not change `ng-openapi` generation because of module tags. Do not add `/docs` or `/docs-json` as tagged business operations.
```

- [ ] **Step 2: Require missing tags when a change touches a NestJS service**

In the same file, replace:

```markdown
- A change that touches a NestJS service mounts these routes when they are missing.
```

with:

```markdown
- A change that touches a NestJS service mounts these routes when they are missing. When module tags are missing, add `@ApiTags('<module>')` on each HTTP controller.
```

- [ ] **Step 3: Confirm the owner file matches the new assertions and later files still fail**

Run: `node --test tests/guidance.test.mjs`

Expected: FAIL. Assertions against `microservices.md` for `@ApiTags('<module>')`, `auth` and `organizations` pass. The test still fails because `bootstrap.md`, `monorepo.md`, `backend.md` or `schema.yaml` `version: 19` is missing.

- [ ] **Step 4: Stop without committing unless the user asks**

---

### Task 3: Point bootstrap, monorepo and backend tests at the module-tag rule

**Files:**
- Modify: `openspec/schemas/nx-clean-architecture/references/change-types/bootstrap.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/architecture/monorepo.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/testing/backend.md`
- Test: `tests/guidance.test.mjs`

**Interfaces:**
- Consumes: tag rule from Task 2 in `microservices.md`
- Produces: bootstrap, checklist and backend verification guidance that name module tags

- [ ] **Step 1: Require module tags when bootstrapping a NestJS service**

In `openspec/schemas/nx-clean-architecture/references/change-types/bootstrap.md`, replace:

```markdown
When this change creates a NestJS service, follow [microservices.md](../architecture/microservices.md) for layout, MikroORM `forRootAsync`, compiled OpenAPI and non-production `/docs`. Follow [packages.md](../architecture/packages.md) for generated clients when a frontend in this change consumes the service. Add Testcontainers integration against PostgreSQL.
```

with:

```markdown
When this change creates a NestJS service, follow [microservices.md](../architecture/microservices.md) for layout, MikroORM `forRootAsync`, compiled OpenAPI, module tags and non-production `/docs`. Follow [packages.md](../architecture/packages.md) for generated clients when a frontend in this change consumes the service. Add Testcontainers integration against PostgreSQL.
```

- [ ] **Step 2: Extend the Nest post-generate checklist**

In `openspec/schemas/nx-clean-architecture/references/architecture/monorepo.md`, replace:

```markdown
6. Automate OpenAPI + `ng-openapi` generation without editing generated client sources. Follow [packages.md](packages.md).
```

with:

```markdown
6. Automate OpenAPI + `ng-openapi` generation without editing generated client sources. Tag each OpenAPI business operation with its module folder name. Follow [packages.md](packages.md) and [microservices.md](microservices.md).
```

- [ ] **Step 3: Add backend checks for module tags**

In `openspec/schemas/nx-clean-architecture/references/testing/backend.md`, after:

```markdown
- Swagger runtime: with Supertest against the Nest app, assert that `GET /docs` serves the UI and `GET /docs-json` returns the OpenAPI document when `NODE_ENV` is not `production`. Assert that both routes return 404 when `NODE_ENV=production`. Follow [microservices.md](../architecture/microservices.md).
```

add:

```markdown
- OpenAPI module tags: inspect the compiled OpenAPI document or `GET /docs-json` outside production. Assert that each business operation owned by `modules/<module>/` has `"tags": ["<module>"]`, for example `["auth"]` or `["organizations"]`. Keep `/docs` and `/docs-json` out of the service OpenAPI business operations. Follow [microservices.md](../architecture/microservices.md).
```

- [ ] **Step 4: Confirm guidance assertions pass except schema revision**

Run: `node --test tests/guidance.test.mjs`

Expected: FAIL only because `schema.yaml` is still `version: 18`. Assertions for `microservices.md`, `bootstrap.md`, `monorepo.md` and `backend.md` pass.

- [ ] **Step 5: Stop without committing unless the user asks**

---

### Task 4: Bump schema revision 19 and record the changelog

**Files:**
- Modify: `openspec/schemas/nx-clean-architecture/schema.yaml`
- Modify: `CHANGELOG.md`
- Test: `tests/guidance.test.mjs`

**Interfaces:**
- Consumes: completed guidance edits from Tasks 2 and 3
- Produces: schema revision `19` and changelog text for OpenAPI module tags

- [ ] **Step 1: Bump the schema version**

In `openspec/schemas/nx-clean-architecture/schema.yaml`, replace:

```yaml
version: 18
```

with:

```yaml
version: 19
```

Do not change schema instructions.

- [ ] **Step 2: Record revision 19 in the changelog**

In `CHANGELOG.md`, replace:

```markdown
Release versions are semantic. The schema YAML `version` is an independent integer revision. This tree uses schema revision `18`.
```

with:

```markdown
Release versions are semantic. The schema YAML `version` is an independent integer revision. This tree uses schema revision `19`.
```

Add this bullet at the top of Unreleased, above the installer `--gitignore` bullet:

```markdown
- Align `nx-clean-architecture` with schema revision `19`. NestJS OpenAPI operations carry one `@ApiTags` value equal to the module folder name, such as `auth` or `organizations`. Swagger UI groups by those tags. `ng-openapi` client generation is unchanged.
```

- [ ] **Step 3: Run the distribution suite**

Run:

```sh
node --test
openspec schema validate nx-clean-architecture --json
git tag -l
```

Expected: all tests pass, schema valid with no issues, no new tag. `tests/guidance.test.mjs` sees `@ApiTags('<module>')`, `module tags`, `module folder`, `["auth"]`, `["organizations"]` and `version: 19`.

- [ ] **Step 4: Confirm the symlink still points at the canonical schema**

Run: `python3 -c "import os; print(os.path.realpath('schemas/nx-clean-architecture'))"`

Expected: path ends with `openspec/schemas/nx-clean-architecture`.

- [ ] **Step 5: Stop without tagging**

Report schema revision `19`, the module-tag rule, and the test result. Do not scaffold a NestJS service in this repository. Do not re-run AC-001 through AC-010. Do not tag, publish, deploy or commit unless the user asks.
