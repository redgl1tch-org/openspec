# NestJS verification

- Vitest: cover entity invariants, value objects, command effects and query results, including expected business failures.
- Supertest: send valid and invalid HTTP requests. Compare validation, status, error mapping and response shape to the OpenAPI contract. Check compatibility with existing consumers.
- Testcontainers: use real PostgreSQL to test repository queries, constraints and round-trip mapping. Start migrations from empty and compatible prior schemas.
- In an atomic operation, stage a write and force a business failure, then separately a technical exception. Query from a fresh persistence context after each attempt to prove no partial write survived. Verify successful commits too.

Report unavailable integration infrastructure as blocked. An in-memory fake does not prove transaction or migration behavior.
