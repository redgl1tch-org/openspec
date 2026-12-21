# Design

## Context
Consult `references/change-types/refactor.md`, `references/architecture/microservices.md` and `references/conventions/typescript.md`. The repository already converts domain and persistence values inline.

## Architecture
Keep `customer.mapper.ts` private to `customers-service` under `modules/customers/infrastructure/persistence/`. Do not import ORM types into the domain.

## Affected Components
Replace inline transformations in `customer.mikro-orm-repository.ts` with `toDomain` and `toPersistence`. Verify consumers through the same repository contract.

## Data Flow
Read rows through `toDomain` and send updates through `toPersistence`. Preserve identity, optional values and existing failure behavior. Keep transaction control in the repository's existing infrastructure.

## Decisions
ADR-001: extract a local mapper instead of a workspace utility. It depends on a service-owned representation and has no independent consumer.

## Risks and Trade-offs
Compare baseline and post-extraction results for the same fixtures. If behavior differs, restore equivalence before completion or seek approval for a separate behavior change.
