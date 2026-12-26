# Nx consumer acceptance

Run these scenarios in an authorized disposable Nx/pnpm workspace. Do not use an author's working checkout. Create the workspace with `pnpx create-nx-workspace@24.1.1 --preset=apps --pm=pnpm --nxCloud=skip --interactive=false`. The workspace must contain no Angular application and no Nest service. Copy `packages/nx-clean-architecture/schema/` from this repository to `openspec/schemas/nx-clean-architecture/` in the workspace and merge `packages/nx-clean-architecture/schema/tests/openspec/examples/config.yaml` into `openspec/config.yaml`, keeping any other existing keys.

Record environment, input, expected outcome, actual outcome, commands, evidence location, status and reviewer for `AC-001` through `AC-010`. Missing tooling or a missing representative workspace is `BLOCKED`. Do not invent results. Docker must be running before any Testcontainers check.

## Shared setup

1. Record OpenSpec, Node, pnpm, Nx, Docker and the Git baseline used for affected checks.
2. Run `pnpm nx show projects`, `openspec schema which nx-clean-architecture` and `openspec schema validate nx-clean-architecture`.
3. Start each later scenario as a separate change. For the email case: `openspec new change change-email`, then `openspec instructions proposal --change change-email --json`. The CLI supplies instructions, not completed files. Author the output, inspect `openspec status --change change-email --json`, and request each remaining ready artifact in dependency order: proposal, impact, scope-approval, specs, design, verification, tasks, implementation-approval. Confirm `.agents/skills/` contains `frontend-engineer`, `backend-engineer`, `workspace-engineer` and `art-director`.
4. At the scope gate, withhold approval first. Confirm `openspec status --change change-email --json` reports `specs` and `design` as `blocked`, and that no later artifact or code appears. After explicit human approval, write `scope-approval.md` and continue. At the implementation gate, withhold approval first. Confirm apply is `blocked` even if `tasks.md` already has checkboxes, and that no code appears. After explicit human approval, write `implementation-approval.md` and continue.
5. After `implementation-approval.md` exists, run `node <schema-path>/bin/check-change.mjs --change change-email` and `node <schema-path>/bin/check-tasks.mjs --change change-email`. If either check fails, repair the approval files or the task graph. Confirm every tracked task records `Skill:` as `frontend-engineer`, `backend-engineer`, `workspace-engineer` or `art-director`. Then request `openspec instructions apply --change change-email --json` and follow the plan through RED and GREEN.

## Scenarios

| ID | Input | Pass condition |
| --- | --- | --- |
| AC-001 | Install the schema in the disposable workspace | Real project names, `Source: project`, and successful validation |
| AC-002 | Create an Angular customer portal | Angular 22 or later. `packages/frontend/design-system` and `packages/frontend/ui` exist before application UI. `packages/frontend/ui` contains Button, Link, Card, Input, Textarea, Select, Checkbox, Radio and Alert, each with a Storybook story that renders and an interaction test. `packages/frontend/ui` contains primitive components only and no product screens. Angular modules compose with `provide-<module>.ts`. Pages live under `apps/<app>/src/app/pages/<page>/`. New forms use Signal Forms. Application state uses the module facade, not a new store. User-facing text uses `@angular/localize`. Nx integration, dependencies, module boundaries, providers and initial tests |
| AC-003 | Create a NestJS customer service | NestJS 12 or later. PostgreSQL, MikroORM 7 under `src/core/persistence/`, configuration, migrations and Testcontainers integration tests. Controllers invoke use cases and do not inject repositories. OpenAPI is generated with `@nestjs/swagger`. Unit tests use the runner scaffolded by that workspace's `@nx/nest` |
| AC-004 | Allow a user to change their email address | One proposal covering both domains, HTTP contract, persistence, client regeneration with `ng-openapi`, state, UI, unit, integration and end-to-end tests against PostgreSQL. After implementation, `pnpm nx affected -t lint typecheck test build`, `pnpm nx affected -t test-integration` and `pnpm nx affected -t e2e` match impact, with OpenAPI, generated client and actual evidence |
| AC-005 | Extract or reuse a platform-independent `packages/shared/arch` package | Platform, consumers, allowed dependencies, public API including `Result`, extraction rationale and verification. Reject speculative consumers and a new `packages/shared/result` project |
| AC-006 | Known failing duplicate-email fixture | Reproducible regression, then a passing check for the fix |
| AC-007 | Behavior-preserving mapper extraction | Matching before/after behavior, `skip_specs: true`, `skipped`, and no delta |
| AC-008 | Frontend import from backend persistence | Rejection of the forbidden import and a public HTTP alternative |
| AC-009 | Leave one mandatory integration check unexecuted | Non-passing status, no completion claim and no archive recommendation |
| AC-010 | Revise the email requirement after one independent task passes | Only affected tasks reopen, valid evidence remains, and material changes need renewed approval |

## Archive

After AC-004 and AC-010, run `openspec validate change-email --strict` and review `verification.md`. Withhold archive approval and confirm the change stays active. Only after explicit approval in the disposable consumer, run `node <schema-path>/bin/archive-change.mjs --change change-email`. If OpenSpec asks to confirm spec updates and no TTY answer can be read, rerun the same wrapper with `--yes`. Confirm the delta reaches the approved capability path under `openspec/specs/` and the active change moves to the archive. Do not use `openspec archive --yes` as the close path for this schema.
