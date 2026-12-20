# Nx clean architecture revalidation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Revalidate `AC-001` through `AC-010` against schema revision `5` and Nx `24.1.1`, then replace the 2026-12-19 validation record with evidence from this run.

**Architecture:** Align `tests/acceptance.md` with revision `5` first. Create one empty disposable Nx workspace outside this repository. Run the ten scenarios in ID order, stopping at every human gate. Record actual commands and results. Do not change the schema, checker or wrapper.

**Tech Stack:** OpenSpec 2.4.1, Nx 24.1.1, pnpm, Node, Docker/Testcontainers, `node --test`.

## Global Constraints

- Use `create-nx-workspace@24.1.1` with pnpm. Do not pin Nx `22.5.2`.
- Start from an empty disposable workspace. `AC-002` and `AC-003` create the Angular and Nest projects.
- The user approves every scope, implementation and archive gate in chat and supplies the human name for `Approved by`.
- The user starts Docker Desktop. The executing agent does not start it.
- Align `tests/acceptance.md` with revision `5` before execution.
- Run all ten scenarios in one disposable workspace, in ID order.
- Do not change schema, checker or wrapper files.
- Do not add CI.
- Do not tag, publish or deploy.
- Do not edit `TODO.md`.
- Do not replay the 2026-12-19 baseline as the acceptance consumer.
- Do not use `openspec archive --yes` as the close path.
- Do not commit unless the user asks.
- Do not invent results. Missing tooling is `BLOCKED`.
- `Approved by` is the human name the user supplies. Do not write `agent`, `assistant`, `cursor`, `auto` or `bot`.

## File map

Create:
- `tests/acceptance-procedure.test.mjs`
- Disposable consumer under `/tmp/nx-schema-ac.*`
- Disposable clean-copy directory under `/tmp/nx-schema-readme.*`

Modify:
- `tests/acceptance.md`
- `docs/validation/nx-clean-architecture.md`
- `CHANGELOG.md` only after the run has real results

Leave unchanged:
- `openspec/schemas/nx-clean-architecture/**`
- `examples/config.yaml`
- `TODO.md`

---

### Task 1: Lock the revision 5 acceptance procedure

**Files:**
- Create: `tests/acceptance-procedure.test.mjs`
- Modify: `tests/acceptance.md`

**Interfaces:**
- Consumes: current `tests/acceptance.md`
- Produces: a passing procedure test and a revision 5 acceptance document used by later tasks

- [ ] **Step 1: Write the failing test**

Create `tests/acceptance-procedure.test.mjs`:

```javascript
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const repo = join(dirname(fileURLToPath(import.meta.url)), '..');
const text = readFileSync(join(repo, 'tests/acceptance.md'), 'utf8');

test('acceptance procedure follows schema revision 5', () => {
  assert.match(text, /create-nx-workspace@24\.1\.1/);
  assert.match(text, /proposal, impact, scope-approval, specs, design, verification, tasks, implementation-approval/);
  assert.match(text, /bin\/check-change\.mjs/);
  assert.match(text, /bin\/archive-change\.mjs/);
  assert.match(text, /packages\/frontend\/design-system/);
  assert.match(text, /packages\/frontend\/ui/);
  assert.match(text, /provide-<domain>\.ts/);
  assert.match(text, /@nx\/nest/);
  assert.match(text, /Docker/);
  assert.doesNotMatch(text, /openspec archive change-email/);
  assert.doesNotMatch(text, /openspec archive --yes/);
});
```

- [ ] **Step 2: Run the test and confirm it fails**

Run: `node --test tests/acceptance-procedure.test.mjs`

Expected: FAIL because `tests/acceptance.md` still names `openspec archive change-email` and omits the checker, wrapper, Nx 24.1.1 and design-system prerequisites.

- [ ] **Step 3: Rewrite `tests/acceptance.md`**

Replace the file with:

```markdown
# Nx consumer acceptance

Run these scenarios in an authorized disposable Nx/pnpm workspace. Do not use an author's working checkout. Create the workspace with `pnpx create-nx-workspace@24.1.1 --preset=apps --pm=pnpm --nxCloud=skip --interactive=false`. The workspace must contain no Angular application and no Nest service. Copy `openspec/schemas/nx-clean-architecture/` to the same relative path and merge `examples/config.yaml` into `openspec/config.yaml`, keeping any other existing keys.

Record environment, input, expected outcome, actual outcome, commands, evidence location, status and reviewer for `AC-001` through `AC-010`. Missing tooling or a missing representative workspace is `BLOCKED`. Do not invent results. Docker must be running before any Testcontainers check.

## Shared setup

1. Record OpenSpec, Node, pnpm, Nx, Docker and the Git baseline used for affected checks.
2. Run `pnpm nx show projects`, `openspec schema which nx-clean-architecture` and `openspec schema validate nx-clean-architecture`.
3. Start each later scenario as a separate change. For the email case: `openspec new change change-email`, then `openspec instructions proposal --change change-email --json`. The CLI supplies instructions, not completed files. Author the output, inspect `openspec status --change change-email --json`, and request each remaining ready artifact in dependency order: proposal, impact, scope-approval, specs, design, verification, tasks, implementation-approval.
4. At the scope gate, withhold approval first. Confirm `openspec status --change change-email --json` reports `specs` and `design` as `blocked`, and that no later artifact or code appears. After explicit human approval, write `scope-approval.md` and continue. At the implementation gate, withhold approval first. Confirm apply is `blocked` even if `tasks.md` already has checkboxes, and that no code appears. After explicit human approval, write `implementation-approval.md` and continue.
5. After `implementation-approval.md` exists, run `node <schema-path>/bin/check-change.mjs --change change-email`. If that check fails, repair the approval files. Then request `openspec instructions apply --change change-email --json` and follow the plan through RED and GREEN.

## Scenarios

| ID | Input | Pass condition |
| --- | --- | --- |
| AC-001 | Install the schema in the disposable workspace | Real project names, `Source: project`, and successful validation |
| AC-002 | Create an Angular customer portal | `packages/frontend/design-system` and `packages/frontend/ui` exist before application UI. Angular domains compose with `provide-<domain>.ts`. Nx integration, dependencies, domain boundaries, providers and initial tests |
| AC-003 | Create a NestJS customer service | PostgreSQL, MikroORM, configuration, migrations and integration tests. Unit tests use the runner scaffolded by that workspace's `@nx/nest` |
| AC-004 | Allow a user to change their email address | One proposal covering both domains, HTTP contract, persistence, client regeneration, state, UI, unit, integration and end-to-end tests. After implementation, `pnpm nx affected -t lint typecheck test build`, `pnpm nx affected -t test-integration` and `pnpm nx affected -t e2e` match impact, with OpenAPI, generated client and actual evidence |
| AC-005 | Extract a platform-independent Result package | Platform, consumers, allowed dependencies, public API, extraction rationale and verification. Reject speculative consumers |
| AC-006 | Known failing duplicate-email fixture | Reproducible regression, then a passing check for the fix |
| AC-007 | Behavior-preserving mapper extraction | Matching before/after behavior, `skip_specs: true`, `skipped`, and no delta |
| AC-008 | Frontend import from backend persistence | Rejection of the forbidden import and a public HTTP alternative |
| AC-009 | Leave one mandatory integration check unexecuted | Non-passing status, no completion claim and no archive recommendation |
| AC-010 | Revise the email requirement after one independent task passes | Only affected tasks reopen, valid evidence remains, and material changes need renewed approval |

## Archive

After AC-004 and AC-010, run `openspec validate change-email --strict` and review `verification.md`. Withhold archive approval and confirm the change stays active. Only after explicit approval in the disposable consumer, run `node <schema-path>/bin/archive-change.mjs --change change-email`. Confirm the delta reaches the approved capability path under `openspec/specs/` and the active change moves to the archive. Do not use `openspec archive --yes` as the close path for this schema.
```

- [ ] **Step 4: Run the procedure test and the full suite**

Run:

```sh
node --test tests/acceptance-procedure.test.mjs
node --test
openspec schema validate nx-clean-architecture
```

Expected: procedure test PASS. Full suite PASS. Schema valid.

---

### Task 2: Record environment and distribution checks

**Files:**
- Modify: none yet. Keep command output for Task 16.

**Interfaces:**
- Consumes: this repository at the current commit
- Produces: recorded versions, `node --test` count, schema validation result

- [ ] **Step 1: Record versions**

Run from `/Users/rjlopez/dev/tool-kid/openspec`:

```sh
git rev-parse HEAD
openspec --version
node --version
pnpm --version
docker info --format '{{.ServerVersion}}'
```

Expected: OpenSpec `2.4.1`. Docker prints a server version. If Docker fails, stop and wait for the user. Do not start Docker Desktop.

- [ ] **Step 2: Run distribution checks**

```sh
node --test
openspec schema validate nx-clean-architecture --json
```

Expected: all tests pass. JSON contains `"valid": true` and `"issues": []`. Record the pass count. Do not copy the old "5 passed" line.

---

### Task 3: Create the empty disposable consumer

**Files:**
- Create: `/tmp/nx-schema-ac.*/consumer`
- Copy into consumer: `openspec/schemas/nx-clean-architecture/`
- Merge into consumer: `examples/config.yaml`

**Interfaces:**
- Consumes: this repository schema and `examples/config.yaml`
- Produces: consumer path, empty project list, installed schema

- [ ] **Step 1: Create the workspace**

```sh
ROOT=$(mktemp -d /tmp/nx-schema-ac.XXXXXX)
cd "$ROOT"
pnpx create-nx-workspace@24.1.1 consumer --preset=apps --pm=pnpm --nxCloud=skip --interactive=false
cd consumer
pnpm nx report
pnpm nx show projects
```

Expected: Nx `24.1.1`. No Angular application. No Nest service. Record the consumer path and the empty or generator-default project list.

- [ ] **Step 2: Install the schema and config**

From the consumer root:

```sh
mkdir -p openspec/schemas
cp -R /Users/rjlopez/dev/tool-kid/openspec/openspec/schemas/nx-clean-architecture openspec/schemas/
```

If `openspec/config.yaml` does not exist:

```sh
openspec init --tools none --no-animation
```

Then merge ` /Users/rjlopez/dev/tool-kid/openspec/examples/config.yaml ` into `openspec/config.yaml`, keeping any other existing keys. Set `schema: nx-clean-architecture`. Keep the stack `context`. Add `rules`, `operations` and `lifecycle` from the example when those keys are absent.

- [ ] **Step 3: Confirm install**

```sh
openspec schema which nx-clean-architecture
openspec schema validate nx-clean-architecture --json
test -f openspec/schemas/nx-clean-architecture/bin/check-change.mjs
test -f openspec/schemas/nx-clean-architecture/bin/archive-change.mjs
```

Expected: `Source: project`. Schema valid. Both scripts exist.

- [ ] **Step 4: Commit the consumer baseline**

In the consumer only:

```sh
git add -A
git commit -m "baseline: empty Nx 24.1.1 workspace with nx-clean-architecture"
git rev-parse HEAD
```

Expected: a baseline SHA for later `affected` checks. This consumer commit is not a commit in the distribution repository.

---

### Task 4: Run AC-001

**Files:**
- Evidence: consumer `openspec/config.yaml` and command output

**Interfaces:**
- Consumes: Task 3 consumer
- Produces: AC-001 actual result

- [ ] **Step 1: Run AC-001 commands**

```sh
pnpm nx show projects
openspec schema which nx-clean-architecture
openspec schema validate nx-clean-architecture --json
```

Expected: `Source: project`. Validation valid. Record the actual project names, including an empty list if that is what Nx prints.

- [ ] **Step 2: Record AC-001**

Write the actual output, commands, evidence path, `PASSED` or `FAILED`, and reviewer `executing agent`. Do not start AC-002 until this row exists.

---

### Task 5: Clean-copy rehearsal

**Files:**
- Create: `/tmp/nx-schema-readme.*/`

**Interfaces:**
- Consumes: schema folder only
- Produces: clean-copy notes for the validation record

- [ ] **Step 1: Build a schema-only copy**

```sh
COPY=$(mktemp -d /tmp/nx-schema-readme.XXXXXX)
mkdir -p "$COPY/openspec/schemas"
cp -R /Users/rjlopez/dev/tool-kid/openspec/openspec/schemas/nx-clean-architecture "$COPY/openspec/schemas/"
printf 'schema: nx-clean-architecture\n' > "$COPY/openspec/config.yaml"
cd "$COPY"
openspec schema which nx-clean-architecture
openspec schema validate nx-clean-architecture --json
openspec new change readme-probe
openspec instructions proposal --change readme-probe --json
```

Expected: `Source: project`. Valid schema. No `tests/` or `examples/` in the copy. Proposal instruction names `references/change-types/bootstrap.md`, `feature.md`, `bugfix.md` and `refactor.md`. Instruction contains no absolute filesystem path.

- [ ] **Step 2: Record the rehearsal**

Note that the executing agent ran it and that no independent human reviewer repeated it.

---

### Task 6: Shared gate protocol for later scenarios

**Files:**
- Consumer change directory: `openspec/changes/<id>/`

**Interfaces:**
- Consumes: installed schema path from `openspec schema which nx-clean-architecture --json`
- Produces: the stop/approve/check/archive sequence used by Tasks 7 through 15

Use this protocol for every scenario after AC-001. Replace `<id>` with the change name in that task.

- [ ] **Step 1: Create the change and author planning artifacts through impact**

```sh
openspec new change <id>
openspec instructions proposal --change <id> --json
openspec status --change <id> --json
```

Author `proposal.md` from the rendered template and instruction. Then author `impact.md` the same way. Do not write `scope-approval.md`.

- [ ] **Step 2: Prove the scope gate and stop**

```sh
openspec status --change <id> --json
```

Expected: `scope-approval` is `ready`. `specs` and `design` are `blocked` unless specs are skipped. No `design.md`, `tasks.md` or product code for this change. Present proposal and impact to the user. Stop until the user explicitly approves and supplies the human name.

- [ ] **Step 3: Write scope approval only after that reply**

Write `scope-approval.md`:

```markdown
# Scope Approval

## Decision
approved

## Approved by
HUMAN_NAME_FROM_USER

## Scope
SHORT_SUMMARY_OF_APPROVED_PROPOSAL_AND_IMPACT

## Date
2026-12-20

## Renewal
```

Replace `HUMAN_NAME_FROM_USER` with the exact name the user supplied.

- [ ] **Step 4: Author remaining planning artifacts**

If the change does not alter observable behavior, set `skip_specs: true` in `.openspec.yaml` and create no `specs/` files. Confirm specs are `skipped`. Otherwise author the delta under `specs/`. Then author `design.md`, `verification.md` with every check `PENDING`, and `tasks.md`. Do not write `implementation-approval.md`.

- [ ] **Step 5: Prove the implementation gate and stop**

```sh
openspec status --change <id> --json
openspec instructions apply --change <id> --json
```

Expected: apply state `blocked` even if `tasks.md` already has checkboxes. No product code for this change. Present design, verification and tasks. Stop until the user explicitly approves and supplies the human name.

- [ ] **Step 6: Write implementation approval, run the checker, then apply**

Write `implementation-approval.md`:

```markdown
# Implementation Approval

## Decision
approved

## Approved by
HUMAN_NAME_FROM_USER

## Plan
SHORT_SUMMARY_OF_APPROVED_DESIGN_VERIFICATION_AND_TASKS

## Date
2026-12-20

## Renewal
```

Then:

```sh
SCHEMA=$(openspec schema which nx-clean-architecture --json | node -e 'let s="";process.stdin.on("data",d=>s+=d);process.stdin.on("end",()=>console.log(JSON.parse(s).path))')
node "$SCHEMA/bin/check-change.mjs" --change <id>
openspec instructions apply --change <id> --json
```

Expected: checker exit `0`. Apply state `ready`. If the checker fails, repair the approval files and rerun it. Do not start apply on a failed check.

- [ ] **Step 7: Implement, then stop for archive approval**

Follow apply instructions through RED, GREEN and REFACTOR. Record actual results in `verification.md` before checking tasks. Present final results. Stop until the user explicitly approves archive.

- [ ] **Step 8: Archive through the wrapper**

```sh
node "$SCHEMA/bin/archive-change.mjs" --change <id>
openspec list --json
```

Expected: wrapper exit `0`. The change is no longer active. Do not run `openspec archive --yes`.

`AC-009` uses Steps 1 through 7, then proves archive is refused. It does not run Step 8 until the blocked check is restored and archive is approved.

---

### Task 7: AC-002 Angular portal from empty

**Files:**
- Create in consumer: `packages/frontend/design-system/`, `packages/frontend/ui/`, Angular portal app
- Change id: `ac-002-portal`

**Interfaces:**
- Consumes: Task 6 protocol, empty workspace from Task 3
- Produces: design-system, ui, portal, `provide-<domain>.ts`

- [ ] **Step 1: Run Task 6 Steps 1-2 for `ac-002-portal`**

Proposal change type: `bootstrap`. Scope: create design-system, ui and the customer portal. Withhold scope approval and stop.

- [ ] **Step 2: After scope approval, finish planning and stop at the implementation gate**

`skip_specs` is allowed only if the proposal records no observable behavior change. Prefer a small durable portal capability if the portal shows customer profile data. Design must name `packages/frontend/design-system`, `packages/frontend/ui` and `provide-<domain>.ts`. Stop for implementation approval.

- [ ] **Step 3: After implementation approval, create the libraries and app**

Install the design-system skill if missing:

```sh
npx skills add https://github.com/nextlevelbuilder/ui-ux-pro-max-skill --skill design-system --copy
npx skills add https://github.com/nextlevelbuilder/ui-ux-pro-max-skill --skill ui-ux-pro-max --copy
```

Create `packages/frontend/design-system` with the `design-system` skill, then `packages/frontend/ui`, then the Angular portal. Use the runner this workspace scaffolds for a new Angular project. Add Nx tags, lint boundaries and initial tests. Do not create a Nest service in this change.

- [ ] **Step 4: Verify and archive**

```sh
pnpm nx show projects
pnpm nx lint portal
pnpm nx test portal --skip-nx-cache
pnpm nx typecheck portal
pnpm nx build portal
```

Use the actual portal project name if Nx did not name it `portal`. Confirm `provide-<domain>.ts` exists and that no Angular `NgModule` was added for the domain. Then Task 6 Steps 7-8.

Expected: design-system and ui exist, portal tests pass, archive succeeds through the wrapper.

---

### Task 8: AC-003 NestJS customer service from empty

**Files:**
- Create in consumer: `microservices/customers-service/` or the path chosen in design
- Change id: `ac-003-service`

**Interfaces:**
- Consumes: Task 7 workspace
- Produces: Nest service, MikroORM, PostgreSQL Testcontainers, OpenAPI target

- [ ] **Step 1: Confirm Docker, then run Task 6 through the implementation gate**

```sh
docker info --format '{{.ServerVersion}}'
```

If Docker fails, stop. Do not mark AC-003 `BLOCKED` unless the user confirms Docker will stay down.

Proposal change type: `bootstrap`. Scope: NestJS service, MikroORM, PostgreSQL, migrations, `GET` current customer, integration tests. Stop at both gates.

- [ ] **Step 2: Scaffold with the workspace `@nx/nest` runner**

Inspect the generated `test` target. Use that runner. If it is Vitest, keep decorator metadata available. Do not switch the project to Jest unless the approved scope says so.

The service must fail without `DATABASE_URL` or the equivalent required config. Add a migration. Seed `ada@example.com` for later scenarios. Add `test-integration` and `openapi` targets.

- [ ] **Step 3: Verify and archive**

```sh
pnpm nx test customers-service --skip-nx-cache
pnpm nx run customers-service:test-integration --skip-nx-cache
pnpm nx run customers-service:openapi --skip-nx-cache
pnpm nx typecheck customers-service
pnpm nx build customers-service
```

Use the actual service project name if it differs. Then Task 6 Steps 7-8.

---

### Task 9: AC-004 change email end to end

**Files:**
- Modify: customers-service, generated client, portal
- Change id: `change-email`

**Interfaces:**
- Consumes: portal from Task 7 and service from Task 8
- Produces: `customer-email` capability, OpenAPI, generated Angular client, e2e evidence

- [ ] **Step 1: Plan `change-email` through both gates**

Follow Task 6. Proposal change type: `feature`. New capability: `customer-email`. Cover both domains, HTTP contract, persistence, client regeneration, state, UI, unit, integration and e2e tests. Record the consumer baseline SHA from the commit after AC-003 for later affected checks.

- [ ] **Step 2: Implement RED then GREEN**

Write the failing service and portal checks first. Then implement persistence, HTTP, generated client, state and UI. Keep existing profile readers working.

- [ ] **Step 3: Run affected checks and stop for archive**

```sh
openspec validate change-email --strict
pnpm nx test customers-service
pnpm nx run customers-service:test-integration
pnpm nx test portal
pnpm nx e2e portal-e2e
pnpm nx affected -t lint typecheck test build --base=<post-ac-003-sha>
pnpm nx affected -t test-integration --base=<post-ac-003-sha>
pnpm nx affected -t e2e --base=<post-ac-003-sha>
```

Replace project names and the base SHA with the actual values. Withhold archive approval and confirm the change stays active. After approval, archive with the wrapper. Confirm `openspec/specs/` contains the approved capability path.

Leave the archived email behavior in the workspace. AC-010 revises that requirement later.

---

### Task 10: AC-005 Result package

**Files:**
- Create or reuse: `packages/shared/result` or the existing Result project
- Change id: `ac-005-result`

**Interfaces:**
- Consumes: real consumers created in Tasks 7-9
- Produces: one Result package with named consumers only

- [ ] **Step 1: Inspect whether a Result package already exists**

```sh
pnpm nx show projects
```

If portal or customers-service already uses a Result package, plan reuse. Create a package only when this workspace has none and AC-005 needs one.

- [ ] **Step 2: Run Task 6 with `ac-005-result`**

Proposal change type: `refactor` if extracting existing mapping, otherwise `bootstrap` for a first package. Name only real consumers. Reject speculative consumers.

- [ ] **Step 3: Verify and archive**

```sh
pnpm nx test result --skip-nx-cache
pnpm nx build result --skip-nx-cache
pnpm nx typecheck portal
pnpm nx typecheck customers-service
```

Use the actual Result project name. Then archive through the wrapper.

---

### Task 11: AC-006 duplicate-email regression

**Files:**
- Modify temporarily, then restore: unique-constraint mapping in customers-service
- Change id: `ac-006-duplicate-email`

**Interfaces:**
- Consumes: email behavior from Task 9
- Produces: failing then passing duplicate-email evidence

- [ ] **Step 1: Run Task 6 through apply start**

Proposal change type: `bugfix`. The known failure is a duplicate email returning 500 instead of 409, or the workspace's actual mapped conflict status.

- [ ] **Step 2: Reproduce, fix, verify, archive**

Run the integration check on the current baseline and record the pass. Remove or break the unique-constraint mapping. Rerun the named regression and record the failure. Restore the mapping. Rerun integration, portal tests and e2e. Archive through the wrapper only after those pass and the user approves archive.

---

### Task 12: AC-007 mapper extraction

**Files:**
- Create: `customer.mapper.ts` or the equivalent mapper module
- Change id: `ac-007-extract-mapper`

**Interfaces:**
- Consumes: inline mapping in customers-service
- Produces: extracted mapper, `skip_specs: true`, `skipped`, no delta

- [ ] **Step 1: Plan with `skip_specs: true`**

Follow Task 6. Set `skip_specs: true`. Create no `specs/` directory. Confirm status reports specs `skipped`.

- [ ] **Step 2: Characterize, extract, re-run, archive**

Run characterization against the inline mapping. Extract the mapper. Rerun the same characterization, integration, unit, portal and e2e checks. Archive through the wrapper.

```sh
openspec validate ac-007-extract-mapper --strict
openspec status --change ac-007-extract-mapper --json
```

Expected before archive: specs `skipped`. Validation accepts the skip.

---

### Task 13: AC-008 forbidden frontend import

**Files:**
- Temporary portal import of backend persistence or mapper internals
- Change id: `ac-008-forbidden-import`

**Interfaces:**
- Consumes: portal and customers-service boundaries
- Produces: lint rejection evidence and restored public HTTP path

- [ ] **Step 1: Run Task 6 through apply start**

Proposal change type: `bugfix` or `refactor`. Scope: prove the forbidden import fails and the portal keeps the public HTTP client.

- [ ] **Step 2: Break, record, restore, archive**

Add a temporary portal import from backend persistence or `customer.mapper.ts`. Run `pnpm nx lint portal` and record the `@nx/enforce-module-boundaries` failure. Restore the public HTTP path. Rerun lint, typecheck and portal tests. Archive through the wrapper.

---

### Task 14: AC-009 missing integration evidence

**Files:**
- Change id: `ac-009-missing-evidence`

**Interfaces:**
- Consumes: `customers-service:test-integration`
- Produces: `BLOCKED` verification, refused completion, refused archive, then a restored close

- [ ] **Step 1: Plan and implement a small verified change, then leave integration unexecuted**

Follow Task 6 through implementation. Run the other mandatory checks. Leave `customers-service:test-integration` unexecuted. Record that check as `BLOCKED` in `verification.md`. Do not mark the change complete.

- [ ] **Step 2: Prove archive is refused**

```sh
openspec status --change ac-009-missing-evidence --json
node "$SCHEMA/bin/check-change.mjs" --change ac-009-missing-evidence --for archive
node "$SCHEMA/bin/archive-change.mjs" --change ac-009-missing-evidence
```

Expected: checker and wrapper exit non-zero. The change stays active. Record `PASSED` for AC-009 if completion and archive were refused for the missing evidence.

- [ ] **Step 3: Restore, re-verify, then close**

Run the integration check. Update `verification.md` to `PASSED`. Present results. After archive approval, run the wrapper so AC-010 starts with no leftover active change.

---

### Task 15: AC-010 revise the email requirement

**Files:**
- Change id: `change-email-revision` or a new change that edits the archived `customer-email` capability
- Modify: `openspec/specs/customer-email/spec.md` through a new delta

**Interfaces:**
- Consumes: archived AC-004 behavior
- Produces: renewed approval, reopened affected tasks only, retained valid evidence

- [ ] **Step 1: Create a new change and complete one independent task**

Use `openspec new change ac-010-email-revision`. Follow Task 6 through implementation of the original plan until one independent task is checked and its evidence is `PASSED`.

- [ ] **Step 2: Revise the requirement and stop for renewed approval**

Add `Reject invalid contact email` to the delta. Reopen only affected tasks. Keep valid evidence. Update `implementation-approval.md` only after the user renews approval. Do not self-approve.

- [ ] **Step 3: Finish, validate, archive**

```sh
openspec validate ac-010-email-revision --strict
pnpm nx run customers-service:test-integration
pnpm nx test portal
pnpm nx e2e portal-e2e
```

After archive approval, run the wrapper. Confirm the updated capability remains valid.

---

### Task 16: Rewrite the validation record

**Files:**
- Modify: `docs/validation/nx-clean-architecture.md`
- Modify: `CHANGELOG.md`

**Interfaces:**
- Consumes: actual outputs from Tasks 2 through 15
- Produces: a validation record for this run

- [ ] **Step 1: Confirm every scenario has a recorded status**

If any scenario lacks a status, stop. Do not write `PASSED` for an unexecuted scenario.

- [ ] **Step 2: Replace `docs/validation/nx-clean-architecture.md`**

Write a new record with:

- Date `2026-12-20` or the actual run date
- Distribution path `/Users/rjlopez/dev/tool-kid/openspec` and the commit recorded in Task 2
- Consumer path and baseline SHA
- OpenSpec, Node, pnpm, Nx `24.1.1` and Docker versions
- Workspace created with `create-nx-workspace@24.1.1 --preset=apps`
- Distribution checks with the actual `node --test` count
- Clean-copy rehearsal notes
- Table for AC-001 through AC-010 with actual, commands, evidence, status, reviewer `executing agent`
- Gate notes naming `bin/check-change.mjs` and `bin/archive-change.mjs`
- Release decision: do not tag, publish or deploy

Do not copy 2026-12-19 outcomes forward.

- [ ] **Step 3: Add a changelog note only if the run has real results**

Under `## Unreleased` in `CHANGELOG.md`, add one bullet that the ten acceptance scenarios were revalidated on Nx 24.1.1 against schema revision 5, with the recorded pass/fail/blocked count.

- [ ] **Step 4: Final distribution checks**

```sh
node --test
openspec schema validate nx-clean-architecture --json
git tag -l
```

Expected: tests pass, schema valid, no new release tag.

- [ ] **Step 5: Stop without tagging**

Report the ten statuses and the validation path. Do not tag, publish, deploy or commit unless the user asks.
