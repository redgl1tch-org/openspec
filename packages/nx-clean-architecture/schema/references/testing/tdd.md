# Test-first changes

Read when writing tasks, verification or implementing a behavior change.

## Cycle

1. RED: exercise the requested behavior through a public interface. Confirm the intended assertion fails, not test setup. Record the observation.
2. GREEN: implement the minimum change and run the same test. Check outputs, persisted state and side effects.
3. REFACTOR: improve the design while keeping the suite green. Record actual results under the same verification ID.

RED, GREEN and REFACTOR stay separate tracked tasks with the same `Skill`. After each of those tasks passes `Verify`, create that task's Git commit per [git.md](../conventions/git.md) before starting the next task.

## Project runner

Use the unit runner of that project's Nx `test` target. Do not add a second runner to an existing project. For a new Angular project, use Vitest when that is the runner this workspace scaffolds. For a new NestJS service, use the runner scaffolded by this workspace's `@nx/nest`. Keep `*.integration.spec.ts` and `*.e2e.spec.ts` out of unit selection.

## Isolation

Cover each rule, boundary, transition and failure independently. Use in-memory repositories for use cases; no framework or database for inner layers. Avoid unnecessary mocks, order dependencies and production data.

## Exceptions

Explain exceptions for passive docs, configuration without testable behavior, generated code and pure refactors with adequate passing characterization tests. Verify generated output for reproducibility and contracts. Never weaken tests to obtain a pass.
