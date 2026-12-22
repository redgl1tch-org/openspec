# NestJS microservices

## Layout

Keep each service independently deployable. Use the following layout as needed, excluding tests. Group feature code under `modules/`, not `domains/`. Keep the inner DDD layer named `domain/`.

```text
microservices/<service-name>/src/
├── main.ts
├── app.module.ts
├── config/
├── core/
│   └── persistence/
│       ├── mikro-orm.config.ts
│       └── unit-of-work.interceptor.ts
├── migrations/
└── modules/<module>/
    ├── index.ts
    ├── <module>.module.ts
    ├── domain/
    │   ├── <entity>.ts
    │   ├── <value-object>.vo.ts
    │   ├── <entity>.repository.ts
    │   └── <module>.errors.ts
    ├── application/
    │   ├── <command>/<command>.cmd.ts
    │   └── <query>/<query>.qry.ts
    └── infrastructure/
        ├── http/<use-case>/
        │   ├── <use-case>.controller.ts
        │   └── <use-case>.dto.ts
        └── persistence/
            ├── <entity>.orm-entity.ts
            ├── <entity>.mikro-orm-repository.ts
            └── <entity>.mapper.ts
```

## Domain

- Keep `domain/` flat and framework-free. Entity classes enforce invariants. Use value objects for concepts with their own rules, abstract classes with abstract methods for repositories and typed business errors. Follow the [use-case contract](../conventions/typescript.md).

## HTTP and OpenAPI

- Each HTTP operation has exactly two implementation files. One controller exposes one endpoint and invokes one use case. Convert inputs and map results without business logic or repository access. Keep request and response DTOs, `class-validator`, optional `class-transformer` transformations and OpenAPI metadata in the DTO file.
- Generate OpenAPI from NestJS with `@nestjs/swagger`. If generation cannot resolve a workspace package, register that package path for the generator. Prefer a compiled Nest entry for generation over ad-hoc `tsx`. Verify compatibility before regenerating Angular clients with `ng-openapi`. Never export DTO classes to the frontend. Follow [packages.md](packages.md).
- Outside production, serve Swagger UI at `/docs` and the OpenAPI JSON at `/docs-json`. Mount them in `main.ts` with `SwaggerModule.setup('docs', …)` after the Nest app is created and before `listen`. Treat unset `NODE_ENV` as non-production. When `NODE_ENV` is `production`, do not call `SwaggerModule.setup`; `GET /docs` and `GET /docs-json` return 404. If the service uses `setGlobalPrefix`, mount Swagger outside that prefix so the paths stay `/docs` and `/docs-json`. Serve the same OpenAPI document generated for clients. Runtime Swagger does not replace the compiled generation target. Do not add `/docs` to a module controller or to the service OpenAPI paths.
- A change that touches a NestJS service mounts these routes when they are missing. Do not require a separate bootstrap change.

## Module persistence

- Keep module entities, repositories and mappers under `modules/<module>/infrastructure/persistence/`. Keep MikroORM metadata, relations, indexes and constraints on separate persistence entities. Fulfill repository contracts through explicit `toDomain` and `toPersistence` mappers. Never expose ORM types inward.

## MikroORM wiring

- Keep service-wide MikroORM wiring in `src/core/persistence/`: MikroORM config, request persistence context, unit of work and the PostgreSQL switch. Use `MikroOrmModule.forRootAsync` (or equivalent) so database host, port and credentials are read at runtime. Do not capture `DATABASE_URL` or Nest env at import time when tests or local runs inject Testcontainers ports after module load. On MikroORM 7, use `@mikro-orm/decorators/legacy` with `ReflectMetadataProvider` unless the service has already migrated to the new decorator model.

## Transactions and RequestContext

- Isolate the persistence context per request. `RequestContext` forks the EntityManager; assert request isolation, not identity equality with the root EM. Express atomic operations through an ORM-independent boundary. A failed `Result` returns normally: explicitly prevent commits for business failures **and** technical exceptions. Verify both against PostgreSQL.

## Migrations and service boundaries

- Review and version every structural migration. Disable production schema synchronization. Document recovery before destructive changes. Each service owns its tables; communicate via HTTP contracts or events only. Follow [events.md](events.md).

## Nest module

- In `<module>.module.ts`, register controllers and persistence entities with `@Module`, bind repository implementations, build use cases with `useFactory` and `inject`, and export only public providers consistent with `index.ts`.

## Verification

- Prove repository queries, constraints, migrations and rollback with Testcontainers and real PostgreSQL. Do not treat an in-memory fake as integration evidence.
