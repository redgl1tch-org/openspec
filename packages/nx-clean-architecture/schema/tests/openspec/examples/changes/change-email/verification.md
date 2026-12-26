# Verification

## Verification Plan
Use the installed `references/testing/` guides `tdd.md` and `quality-gates.md`, and consult `backend-engineer` and `frontend-engineer`. These target names describe the example workspace.

- REQ-001 / AC-001: `customer-email` → Update contact email → Available email.
- REQ-002 / AC-002: `customer-email` → Unique customer email → Email already in use.

### VER-001 — REQ-001 and REQ-002
Named tests: `change-email.cmd.spec.ts` covers `Available email` and `Email already in use`; `change-email.integration.spec.ts` repeats both through HTTP and PostgreSQL. Run `pnpm nx test customers-service` and `pnpm nx run customers-service:test-integration`. Expect 200 with persisted email on success, 409 with both profiles unchanged on conflict. Simulate an unexpected failure before commit and verify no partial write.

### VER-002 — NFR-001
Named checks: `openapi-compat` compares the generated contract; `client-generate` runs twice; `profile-summary` typechecks the existing read. Run `pnpm nx run customers-service:openapi` and compare with the base contract. Only the new operation and its types should be added. Run `pnpm nx run customers-client:generate` twice; expect identical output. Run `pnpm nx typecheck profile-summary` for read compatibility.

### VER-003 — REQ-001 and REQ-002
Named tests: `profile.facade.spec.ts` and `profile.page.spec.ts` cover pending state, `Available email` success and `Email already in use` rejection. Run `pnpm nx test portal`. Expect a pending state, updated view on success and retained address plus feedback on conflict. Simulate an outage and check it is not reported as a conflict.

### VER-004 — AC-001, AC-002 and NFR-001
Named tests: `change-email.e2e.spec.ts` reloads after both scenarios with two customers. Run `pnpm nx e2e portal`. Reload after successful and rejected submissions and compare both profiles. Run `pnpm nx affected -t lint typecheck test build` against the recorded base; confirm all affected targets, including boundaries, pass.

## Verification Results
- VER-001: PENDING
- VER-002: PENDING
- VER-003: PENDING
- VER-004: PENDING

### Final outcome
Not executed. This example contains planned checks, not implementation evidence.
