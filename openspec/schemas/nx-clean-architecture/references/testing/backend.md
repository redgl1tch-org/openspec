# NestJS verification

## Unit

- Unit tests: use the NestJS project's Nx `test` target runner. Cover entity invariants, value objects, command effects and query results, including expected business failures. If that runner is Vitest, keep decorator metadata available so constructor injection resolves. When Vitest is the Nest runner, keep decorator metadata available with the transform this workspace already uses, such as `unplugin-swc`. Do not switch an existing Jest project to Vitest, or the reverse, unless this change's approved scope includes that migration.

## HTTP and Supertest

- Supertest: send valid and invalid HTTP requests. Compare validation, status, error mapping and response shape to the OpenAPI contract. Check compatibility with existing consumers.
- Swagger runtime: with Supertest against the Nest app, assert that `GET /docs` serves the UI and `GET /docs-json` returns the OpenAPI document when `NODE_ENV` is not `production`. Assert that both routes return 404 when `NODE_ENV=production`. Follow [microservices.md](../architecture/microservices.md).

## Testcontainers

- Testcontainers: use real PostgreSQL to test repository queries, constraints and round-trip mapping. Start migrations from empty and compatible prior schemas. Keep service-wide MikroORM setup under `src/core/persistence/` with runtime config (`forRootAsync`) so Testcontainers ports are not captured at import time. Follow [microservices.md](../architecture/microservices.md).

## Atomicity

- In an atomic operation, stage a write and force a business failure, then separately a technical exception. Query from a fresh persistence context after each attempt to prove no partial write survived. Verify successful commits too. Do not assert EntityManager identity equality across `RequestContext` forks.

## Unavailable infrastructure

Report unavailable integration infrastructure as blocked. An in-memory fake does not prove transaction or migration behavior.
