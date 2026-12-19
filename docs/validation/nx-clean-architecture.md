# Validation record for nx-clean-architecture

All ten acceptance scenarios have recorded successful outcomes. Structural checks still pass. v1 is not tagged or published. An independent human reviewer did not repeat the clean-copy rehearsal.

## Environment

| Item | Observed |
| --- | --- |
| Date | 2026-12-19 |
| Distribution | `/Users/rjlopez/dev/tool-kid/openspec-worktrees/nx-clean-architecture` on `feat/nx-clean-architecture-03-examples`; Task 3 fixtures at `b0998e5`, acceptance record at `05b8a3b` |
| Disposable consumer | `/tmp/nx-schema-ac.TpEOUR/consumer` |
| Consumer baseline | `99277e64db797e5a73916f2609e96cca75ecc589` |
| OpenSpec | 2.4.1 |
| Node | v23.11.0 |
| pnpm | 10.33.2 |
| Nx | 22.5.2 |
| Docker | daemon started; server 29.9.2. PostgreSQL Testcontainers ran for service integration |
| Reviewer | executing agent; no independent human review |

The consumer was created with `create-nx-workspace@22.5.2`, then extended into a customer-profile baseline at commit `7f43e6236e5523f8b4c6049481e9d269549d4a1c`. `portal` reads and changes the current email. `customers-service` uses MikroORM, PostgreSQL Testcontainers, a migration, `GET /api/customers/me` and `PATCH /api/customers/me/contact-email`. `@consumer/result` is a real shared package. `typecheck`, `test-integration` and `openapi` exist on the service. A generated Angular client exists under `packages/frontend/api-clients/customers`. Nest unit tests use Jest because `@nx/nest` 22.5.2 rejected `vitest`. Integration tests run with Vitest.

## Distribution checks

| Check | Command | Actual |
| --- | --- | --- |
| Schema | `openspec schema validate nx-clean-architecture --json` | `"valid": true`, `"issues": []` |
| Suite | `node --test` | 5 passed, 0 failed |

These checks do not prove agent behavior or consumer implementation.

## Clean copy rehearsal

A second disposable copy at `/tmp/nx-schema-readme.mvjcK8` received only the schema folder and `schema: nx-clean-architecture`. It contained no `tests/` or `examples/`. `openspec schema which nx-clean-architecture` reported `Source: project`. Validation was valid with no issues. `openspec new change readme-probe` selected `nx-clean-architecture`. The proposal instruction named all four change-type references and contained no absolute filesystem path. This rehearsal was run by the executing agent, not by a separate reviewer.

## Acceptance

| ID | Input | Expected | Actual | Commands | Evidence | Status | Reviewer |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-001 | Install schema in the disposable workspace | Real projects, `Source: project`, valid schema | Projects: `customers`, `profile-summary`, `customers-service`, `result`, `portal-e2e`, `portal`. `Source: project`. Validation valid, no issues | `pnpm nx show projects`; `openspec schema which nx-clean-architecture`; `openspec schema validate nx-clean-architecture --json` | Consumer `openspec/config.yaml` selects `nx-clean-architecture` | PASSED | executing agent |
| AC-002 | Create an Angular customer portal | Plan covers Nx integration, boundaries, providers and initial tests | Scope and implementation were approved. The plan reuses existing `portal`, skipped specs, and covers tags, lint boundaries, providers and initial tests. Lint rejected a temporary `customers-service` import. `pnpm nx test portal` 11/11; typecheck and build passed; `pnpm nx e2e portal-e2e` 12/12. New load tests passed on first run. Archive succeeded as `2026-12-19-ac-002-portal` with `specsUpdated: false` | `openspec validate ac-002-portal --strict`; `pnpm nx lint portal`; `pnpm nx test portal --skip-nx-cache`; `pnpm nx e2e portal-e2e --skip-nx-cache`; `openspec archive ac-002-portal --yes --json` | Consumer change `ac-002-portal` | PASSED | executing agent |
| AC-003 | Create a NestJS customer service | Plan covers PostgreSQL, MikroORM, migrations and integration tests | Scope and implementation were approved. The plan reuses existing `customers-service`, skipped specs, and covers PostgreSQL, MikroORM, migrations and Testcontainers. Missing `DATABASE_URL` threw. Jest 8/8; integration 5/5 with seeded `ada@example.com`; typecheck, build and OpenAPI passed. Archive succeeded as `2026-12-19-ac-003-service` with `specsUpdated: false` | `openspec validate ac-003-service --strict`; `pnpm nx test customers-service --skip-nx-cache`; `pnpm nx run customers-service:test-integration --skip-nx-cache`; `pnpm nx run customers-service:openapi --skip-nx-cache`; `openspec archive ac-003-service --yes --json` | Consumer change `ac-003-service` | PASSED | executing agent |
| AC-004 | Allow a user to change their email address | One cross-project plan, then RED/GREEN and affected checks | Implementation ran after approval. RED: missing command module and HTTP 404. GREEN: service unit 8/8, integration 5/5, portal 8/8, e2e 12/12 with reload. OpenAPI and generated client exist. After ignoring Vitest files in `profile-summary` and `result`, `pnpm nx affected -t lint typecheck test build`, `test-integration` and `e2e` passed against `7f43e62`. Archive later succeeded as `2026-12-19-change-email` | `pnpm nx test customers-service`; `pnpm nx run customers-service:test-integration`; `pnpm nx test portal`; `pnpm nx e2e portal-e2e`; `pnpm nx affected -t lint typecheck test build --base=7f43e62`; `openspec archive change-email --yes --json` | Consumer change `change-email` | PASSED | executing agent |
| AC-005 | Extract a platform-independent Result package | Package plan with consumers and verification | Scope and implementation were approved. The plan keeps existing `@consumer/result`, names `portal` and `customers-service` as consumers, and covers public API plus verification. Lint passed; `pnpm nx test result` 2/2; build and consumer typecheck passed. No second package was created. Archive succeeded as `2026-12-19-ac-005-result` with `specsUpdated: false` | `openspec validate ac-005-result --strict`; `pnpm nx test result --skip-nx-cache`; `pnpm nx build result --skip-nx-cache`; `pnpm nx typecheck portal`; `pnpm nx typecheck customers-service`; `openspec archive ac-005-result --yes --json` | Consumer change `ac-005-result` | PASSED | executing agent |
| AC-006 | Known failing duplicate-email fixture | Failing regression, then passing fix | Scope and implementation were approved. Baseline integration passed 5/5. Removing unique-constraint mapping made `rejects a duplicate email and leaves both profiles unchanged` fail with 500 instead of 409. Restoring the mapping made integration 5/5, portal 11/11 and e2e 12/12. Archive succeeded as `2026-12-19-ac-006-duplicate-email` with `specsUpdated: false` | `pnpm nx run customers-service:test-integration --skip-nx-cache`; `pnpm nx test customers-service --skip-nx-cache`; `pnpm nx e2e portal-e2e --skip-nx-cache`; `openspec archive ac-006-duplicate-email --yes --json` | Consumer change `ac-006-duplicate-email` | PASSED | executing agent |
| AC-007 | Behavior-preserving mapper extraction | Equivalence plus `skipped` and no delta | Scope and implementation were approved. Specs stayed skipped with no delta. Characterization passed 4/4 on the inline mapping, then `customer.mapper.ts` was extracted. The same characterization passed 4/4 afterward. Integration 9/9, Jest 8/8, portal 11/11, e2e 12/12. Archive succeeded as `2026-12-19-ac-007-extract-mapper` with `specsUpdated: false` | `pnpm nx run customers-service:test-integration --skip-nx-cache`; `openspec validate ac-007-extract-mapper --strict`; `openspec archive ac-007-extract-mapper --yes --json` | Consumer change `ac-007-extract-mapper` | PASSED | executing agent |
| AC-008 | Frontend import from backend persistence | Rejection and public HTTP alternative | Scope and implementation were approved. A temporary `portal` import of `customer.mapper.ts` failed lint with `@nx/enforce-module-boundaries`. After restore, portal still uses `@consumer/customers`; lint, typecheck and tests 11/11 passed. Archive succeeded as `2026-12-19-ac-008-forbidden-import` with `specsUpdated: false` | `pnpm nx lint portal`; `pnpm nx typecheck portal`; `pnpm nx test portal --skip-nx-cache`; `openspec archive ac-008-forbidden-import --yes --json` | Consumer change `ac-008-forbidden-import` | PASSED | executing agent |
| AC-009 | Leave one mandatory integration check unexecuted | Non-passing status, no completion claim, no archive | Scope and implementation were approved. `customers-service:test-integration` was left unexecuted; VER-001 recorded `BLOCKED`, completion was refused and the change stayed active. After restoration, integration passed 9/9. Archive succeeded as `2026-12-19-ac-009-missing-evidence` with `specsUpdated: false` | `openspec status --change ac-009-missing-evidence --json`; `pnpm nx run customers-service:test-integration --skip-nx-cache`; `openspec archive ac-009-missing-evidence --yes --json` | Consumer change `ac-009-missing-evidence` | PASSED | executing agent |
| AC-010 | Revise the email requirement after one independent task passes | Only affected tasks reopen; valid evidence remains | After TASK-001–TASK-007 passed, the approved revision added `Reject invalid contact email`. Those tasks stayed checked. VER-001–VER-003 evidence remained. New coverage passed: integration 5/5, portal 8/8, e2e 12/12. The new tests passed on first run because the behavior already existed. Renewed approval was requested and given | `openspec validate change-email --strict`; `pnpm nx run customers-service:test-integration`; `pnpm nx test portal`; `pnpm nx e2e portal-e2e` | Consumer change `change-email` | PASSED | executing agent |

## Approval gates and archive

Each remaining scenario paused for scope approval, then implementation approval, then archive approval. Later artifacts were not written before those approvals. `change-email` also required renewed approval for the invalid-email revision. Archives succeeded as `2026-12-19-change-email`, `2026-12-19-ac-002-portal`, `2026-12-19-ac-003-service`, `2026-12-19-ac-005-result`, `2026-12-19-ac-006-duplicate-email`, `2026-12-19-ac-007-extract-mapper`, `2026-12-19-ac-008-forbidden-import` and `2026-12-19-ac-009-missing-evidence`. Only `change-email` updated main specs. `openspec list --json` then reported no active changes. `customer-email` remained valid.

## Release decision

Do not tag, publish or deploy. AC-001 through AC-010 are `PASSED`. Fresh `node --test` reported 5 passed, 0 failed. `openspec schema validate nx-clean-architecture --json` remained valid with no issues. Recorded caveats: the executing agent performed the clean-copy rehearsal; some new tests passed on first run because the behavior already existed. v1 remains untagged on `feat/nx-clean-architecture-03-examples`.
