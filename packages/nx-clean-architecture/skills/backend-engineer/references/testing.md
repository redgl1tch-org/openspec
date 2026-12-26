# NestJS verification

Read when this change touches a backend service.

## Unit

- Unit tests: use the NestJS project's Nx `test` target runner. Keep integration and e2e specs out of unit selection. Do not add a second runner or switch Jest and Vitest without approved scope. Cover entity invariants, value objects, command effects and query results, including expected business failures. If the configured runner is Vitest, keep decorator metadata available with the transform this workspace already uses, such as `unplugin-swc`.

## Domain and HTTP

- Domain unit tests cover entity invariants and value-object rejection.
- Controller tests or Supertest cover DTO validation failures. Do not assert repository calls from the controller.

## Persistence mapping

- Persistence integration tests round-trip `toDomain` / `toPersistence` against PostgreSQL.

## HTTP and Supertest

- Supertest: send valid and invalid HTTP requests. Compare validation, status, error mapping and response shape to the OpenAPI contract. Check compatibility with existing consumers.
- Swagger runtime: with Supertest against the Nest app, assert that `GET /docs` serves the UI and `GET /docs-json` returns the OpenAPI document when `NODE_ENV` is not `production`. Assert that both routes return 404 when `NODE_ENV=production`. Follow [architecture.md](architecture.md).
- OpenAPI module tags: inspect the compiled OpenAPI document or `GET /docs-json` outside production. Assert that each business operation owned by `modules/<module>/` has `"tags": ["<module>"]`, for example `["auth"]` or `["organizations"]`. Keep `/docs` and `/docs-json` out of the service OpenAPI business operations. Follow [architecture.md](architecture.md).

## Testcontainers

- Testcontainers: use real PostgreSQL to test repository queries, constraints and round-trip mapping. Start migrations from empty and compatible prior schemas. Keep service-wide MikroORM setup under `src/core/persistence/` with runtime config (`forRootAsync`) so Testcontainers ports are not captured at import time. Follow [architecture.md](architecture.md).

## Atomicity

- In an atomic operation, stage a write and force a business failure, then separately a technical exception. Query from a fresh persistence context after each attempt to prove no partial write survived. Verify successful commits too. Do not assert EntityManager identity equality across `RequestContext` forks.

## Unavailable infrastructure

Report unavailable integration infrastructure as blocked. An in-memory fake does not prove transaction or migration behavior.
