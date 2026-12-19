# Verification

## Verification Plan
Read `references/testing/tdd.md`, `references/testing/backend.md` and `references/testing/quality-gates.md`. Use the same fixtures before and after extraction. This refactor must start with passing characterization tests, not a deliberately altered expectation.

### VER-001 — AC-001, AC-002
Named tests: `customer.mapper.characterization.spec.ts` covers populated and null reads (`AC-001`) and writes including optional values (`AC-002`). Run `pnpm nx run customers-service:test-integration` against isolated PostgreSQL. Compare customer identity, email, optional values and failure outcomes on reads. Write the same inputs and compare persisted columns through a fresh context. Expect no differences.

### VER-002 — NFR-001
Named checks: existing `customers-service` unit tests and `customers/index.ts` exports remain the public contract. Run `pnpm nx run-many -t lint typecheck test build -p customers-service`. Expect existing consumers to compile and pass without changes. Inspect the domain entry point and imports for exposure of ORM types.

## Verification Results
- VER-001: PENDING — baseline and comparison not executed.
- VER-002: PENDING — consumer checks not executed.

### Final outcome
Equivalence has not yet been demonstrated.
