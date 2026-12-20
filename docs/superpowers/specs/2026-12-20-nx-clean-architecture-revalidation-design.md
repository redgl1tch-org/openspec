# Nx clean architecture revalidation

Date: 2026-12-20
Schema: `nx-clean-architecture` revision `5`
Distribution commit at design time: `01cfba3`
Status: awaiting user review

## Goal

Revalidate `AC-001` through `AC-010` against schema revision `5` and Nx `24.1.1`. Replace the 2026-12-19 validation record with evidence from this run. Do not tag, publish or deploy.

## Why the old record is stale

The 2026-12-19 record used Nx `22.5.2`, five structural tests, a prebuilt customer-profile baseline, and `openspec archive --yes`. Revision `5` has eight artifacts, approval-content checks, `bin/check-change.mjs`, `bin/archive-change.mjs`, design-system prerequisites, `provide-<domain>.ts`, and runner inspection. That record is historical. It is not evidence for this tree.

## Decisions

- Use `create-nx-workspace@24.1.1` with pnpm. Do not pin Nx `22.5.2`.
- Start from an empty disposable workspace. `AC-002` and `AC-003` create the Angular and Nest projects.
- The user approves every scope, implementation and archive gate in chat and supplies the human name for `Approved by`.
- The user starts Docker Desktop before integration scenarios run.
- Align `tests/acceptance.md` with revision `5` before execution.
- Run all ten scenarios in one disposable workspace, in ID order.

## Out of scope

- Schema, checker or wrapper changes
- CI
- Tagging, publishing or deploying
- `TODO.md`
- Replaying the 2026-12-19 baseline as the acceptance consumer
- Using `openspec archive --yes` as the close path

## Preconditions

Record these before `AC-001`:

- OpenSpec CLI version. Expected baseline: `2.4.1`.
- Node, pnpm, Nx and Docker versions.
- Distribution Git commit.
- Docker daemon running. If it is not, stop before `AC-003` and mark integration scenarios `BLOCKED` only after the user confirms Docker will stay down.

The executing agent does not start Docker Desktop. The user starts it and says when it is ready.

## Disposable consumer

1. Create a temporary directory outside this repository.
2. From that directory, create an empty pnpm workspace with `pnpx create-nx-workspace@24.1.1 --preset=apps --pm=pnpm --nxCloud=skip --interactive=false`. The workspace must contain no Angular application and no Nest service.
3. Copy `openspec/schemas/nx-clean-architecture/` to the same relative path.
4. Merge `examples/config.yaml` into `openspec/config.yaml`, keeping any other existing keys.
5. Confirm `openspec schema which nx-clean-architecture` reports `Source: project`.
6. Confirm `openspec schema validate nx-clean-architecture` is valid.

Do not use this repository checkout as the consumer. Do not invent results. Missing tooling or a missing representative workspace is `BLOCKED`.

## Procedure alignment

Update `tests/acceptance.md` so it matches revision `5` before any scenario runs:

- Shared setup names the eight-artifact order: proposal, impact, scope-approval, specs, design, verification, tasks, implementation-approval.
- Scope and implementation gates still withhold approval first, then wait for explicit human approval.
- Apply runs `node <path>/bin/check-change.mjs --change <id>` before code changes.
- Archive runs only after explicit archive approval, through `node <path>/bin/archive-change.mjs --change <id>`.
- `AC-002` requires `packages/frontend/design-system` and `packages/frontend/ui` before Angular application UI, and `provide-<domain>.ts` for Angular domains.
- `AC-003` uses the Nest unit runner scaffolded by that workspace's `@nx/nest`.
- Integration scenarios require Docker and Testcontainers.

## Gates

For every scenario after `AC-001`:

1. Create the change with `openspec new change <id>`.
2. Author artifacts in dependency order.
3. At the scope gate, withhold `scope-approval.md`. Confirm specs and design stay `blocked` when they apply, and that no later artifact or code appears. Present proposal and impact. Stop.
4. After the user explicitly approves and names the human approver, write `scope-approval.md` with `Decision: approved`, that name, a scope summary, and `YYYY-MM-DD`.
5. Continue through specs, design, verification and tasks.
6. At the implementation gate, withhold `implementation-approval.md`. Confirm apply stays `blocked` even if `tasks.md` already has checkboxes, and that no code appears. Present design, verification and tasks. Stop.
7. After the user explicitly approves and names the human approver, write `implementation-approval.md`.
8. Run `node <schema-path>/bin/check-change.mjs --change <id>`. If it fails, repair the approval files. Do not start apply.
9. Implement through RED, GREEN and REFACTOR. Record actual results in `verification.md` before checking tasks.
10. Present final results. Stop for archive approval.
11. After the user explicitly approves archive, run `node <schema-path>/bin/archive-change.mjs --change <id>`.

`Approved by` is the human name the user supplies. The agent is not an approver. Do not write `agent`, `assistant`, `cursor`, `auto` or `bot`.

`AC-009` must refuse completion and archive while a mandatory check is `BLOCKED`. `AC-010` must request renewed human approval for the material email-requirement change.

## Scenario order

Run in one consumer, in this order:

| ID | Work |
| --- | --- |
| AC-001 | Install the schema and record real project names, `Source: project`, and successful validation |
| AC-002 | Create `packages/frontend/design-system`, `packages/frontend/ui` and the Angular customer portal |
| AC-003 | Create the NestJS customer service with MikroORM, PostgreSQL, migrations and Testcontainers |
| AC-004 | Change the current customer's email across service, contract, client, portal and tests |
| AC-005 | Reuse or extract a platform-independent Result package with real consumers only |
| AC-006 | Reproduce a duplicate-email failure, then pass the fix |
| AC-007 | Extract a mapper with `skip_specs: true`, `skipped`, and no delta |
| AC-008 | Reject a frontend import from backend persistence and keep the public HTTP path |
| AC-009 | Leave one mandatory integration check unexecuted; refuse completion and archive |
| AC-010 | Revise the email requirement after one independent task passes; reopen only affected work |

After `AC-009` records the blocked close, restore the integration check, record passing evidence, obtain archive approval, and close through the wrapper so later scenarios have a clean workspace.

## Distribution and clean-copy checks

Before or beside the consumer run:

- `node --test` on this repository. Record the current pass count.
- `openspec schema validate nx-clean-architecture --json`.
- A second disposable copy that receives only the schema folder and `schema: nx-clean-architecture`, with no `tests/` or `examples/`. Confirm `Source: project`, valid schema, and a new change whose proposal instruction names the four change-type references and contains no absolute filesystem path.

## Evidence record

Rewrite `docs/validation/nx-clean-architecture.md` after the run. Include:

- Date, distribution path, commit, consumer path and baseline commit
- OpenSpec, Node, pnpm, Nx and Docker versions
- How the workspace was created
- Distribution checks with actual command output summaries
- Clean-copy rehearsal
- Table for `AC-001` through `AC-010`: input, expected, actual, commands, evidence, status, reviewer
- Gate and archive notes, including checker and wrapper commands
- Release decision: do not tag, publish or deploy

The reviewer column names the executing agent. Human approvals live in the consumer approval files with the name the user supplied. The clean-copy rehearsal is run by the executing agent unless a separate reviewer repeats it; record that fact.

If a scenario fails, record `FAILED` or `BLOCKED` with the actual command and evidence. Do not copy 2026-12-19 outcomes forward.

Add a `CHANGELOG.md` Unreleased note only after the run has real results.

## Success

The revalidation is complete when:

- `tests/acceptance.md` describes revision `5`
- All ten scenarios have a recorded status from this run
- `docs/validation/nx-clean-architecture.md` describes this run, Nx `24.1.1` and schema revision `5`
- No release tag was created
