# NestJS microservices

Read when this change creates or touches a NestJS service, OpenAPI runtime, or MikroORM persistence. Shared TypeScript rules live in the installed schema at `references/conventions/typescript.md`. Load [domain.md](domain.md), [application.md](application.md), [http.md](http.md), [persistence.md](persistence.md) and [module.md](module.md) only when those artifacts are in scope.

## Baseline

- Require NestJS 12 or later. Inspect `@nestjs/core`. Below NestJS 12, pause service work and require the upgrade.
- Require MikroORM 7 or later when the service uses MikroORM. Inspect `@mikro-orm/core`. Below MikroORM 7, pause and require the upgrade.
- On MikroORM 7, import entity decorators from `@mikro-orm/decorators/legacy` and set `ReflectMetadataProvider` unless the service has already migrated to the new decorator model.
- New NestJS 12 apps keep the unit runner `@nx/nest` scaffolds, which is Vitest. Do not switch an existing Jest project to Vitest unless the approved scope includes that migration.
- A new service from the nest-service generator already has `core/persistence`, compiled OpenAPI and `/docs` outside production.

## Layout

Keep each service independently deployable. Use the following layout as needed, excluding tests. Group feature code under `modules/`, not `domains/`. Keep the inner DDD layer named `domain/`.

```text
microservices/<service-name>/src/
├── main.ts
├── app.module.ts
├── config/
├── core/
│   ├── persistence/
│   │   ├── mikro-orm.config.ts
│   │   └── unit-of-work.interceptor.ts
│   └── scheduling/
│       └── <name>.cron.ts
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
        ├── persistence/
        │   ├── <entity>.orm-entity.ts
        │   ├── <entity>.mikro-orm-repository.ts
        │   └── <entity>.mapper.ts
        └── scheduling/
            └── <name>.cron.ts
```

## Cards

- Domain entities and repositories: [domain.md](domain.md)
- Commands and queries: [application.md](application.md)
- Controllers and DTOs: [http.md](http.md)
- MikroORM adapters and mappers: [persistence.md](persistence.md)
- Nest modules: [module.md](module.md)
- Cron jobs: [cron.md](cron.md)

## HTTP and OpenAPI

- Generate OpenAPI from NestJS with `@nestjs/swagger`. Consult `workspace-engineer` for compiled generation and client pitfalls. Never export DTO classes to the frontend. Compiled generation and `/docs-json` use the same module tags. `/docs` groups operations by those tags. Do not change `ng-openapi` generation because of module tags. Do not add `/docs` or `/docs-json` as tagged business operations.
- Put `@ApiTags('<module>')` on the controller class. The tag is the kebab-case module folder name under `modules/<module>/`, such as `auth` or `organizations`. Each controller declares exactly one module tag.
- Outside production, serve Swagger UI at `/docs` and the OpenAPI JSON at `/docs-json`. Mount them in `main.ts` with `SwaggerModule.setup('docs', …)` after the Nest app is created and before `listen`. Treat unset `NODE_ENV` as non-production. When `NODE_ENV` is `production`, do not call `SwaggerModule.setup`; `GET /docs` and `GET /docs-json` return 404. If the service uses `setGlobalPrefix`, mount Swagger outside that prefix so the paths stay `/docs` and `/docs-json`. Serve the same OpenAPI document generated for clients. Runtime Swagger does not replace the compiled generation target. Do not add `/docs` to a module controller or to the service OpenAPI paths.
- A change that touches a NestJS service mounts these routes when they are missing. When module tags are missing, add `@ApiTags('<module>')` on each HTTP controller.

## MikroORM wiring

- Keep service-wide MikroORM wiring in `src/core/persistence/`: MikroORM config, request persistence context, unit of work and the PostgreSQL switch. Use `MikroOrmModule.forRootAsync` (or equivalent) so database host, port and credentials are read at runtime. Do not capture `DATABASE_URL` or Nest env at import time when tests or local runs inject Testcontainers ports after module load. On MikroORM 7, use `@mikro-orm/decorators/legacy` with `ReflectMetadataProvider` unless the service has already migrated to the new decorator model.

## Transactions and RequestContext

- Isolate the persistence context per request. `RequestContext` forks the EntityManager; assert request isolation, not identity equality with the root EM. Express atomic operations through an ORM-independent boundary. A failed `Result` returns normally: explicitly prevent commits for business failures and technical exceptions. Verify both against PostgreSQL.

## Migrations and service boundaries

- Review and version every structural migration. Disable production schema synchronization. Document recovery before destructive changes. Each service owns its tables; communicate via HTTP contracts or events only. Follow [events.md](events.md).

## Verification

- Prove repository queries, constraints, migrations and rollback with Testcontainers and real PostgreSQL. Do not treat an in-memory fake as integration evidence.

## Scaffolding

Create a feature module with nest-module. It registers the module on app.module.ts when that file exists.

Use only these commands. Pass `--service=<service>` and `--no-interactive`. If the artifact already exists, reuse it.

| Generator | Artifact | Required args | Optional args |
| --- | --- | --- | --- |
| `nest-module` | Module folder + `<module>.module.ts` | `<module> --service=<service>` | — |
| `nest-errors` | `<module>.errors.ts` | `--module=<module> --service=<service>` | — |
| `nest-entity` | `<entity>.ts` (domain entity) | `<entity> --module=<module> --service=<service>` | — |
| `nest-value-object` | `<value-object>.vo.ts` | `<value-object> --module=<module> --service=<service>` | — |
| `nest-repository` | `<entity>.repository.ts` (interface) | `<entity> --module=<module> --service=<service>` | — |
| `nest-command` | `<command>.cmd.ts` | `<use-case> --module=<module> --service=<service>` | `--repository=<entity>` |
| `nest-query` | `<query>.qry.ts` | `<use-case> --module=<module> --service=<service>` | `--repository=<entity>` |
| `nest-controller` | `<use-case>.controller.ts` + DTOs | `<use-case> --module=<module> --service=<service>` | `--use-case=<use-case>` |
| `nest-orm-entity` | `<entity>.orm-entity.ts` | `<entity> --module=<module> --service=<service>` | — |
| `nest-mapper` | `<entity>.mapper.ts` | `<entity> --module=<module> --service=<service>` | — |
| `nest-mikro-orm-repository` | `<entity>.mikro-orm-repository.ts` | `<entity> --module=<module> --service=<service>` | — |
| `nest-event` | `<event>` (service-wide) | `<event> --service=<service>` | — |
| `nest-event-publisher` | publisher inside module | `<event> --module=<module> --service=<service>` | — |
| `nest-event-consumer` | consumer inside module | `<event> --module=<module> --service=<service>` | `--use-case=<use-case>` |
| `nest-cron-job` | cron job (service-wide) | `<name> --service=<service>` | — |
| `nest-cron-job` | cron job (module-bound) | `<name> --module=<module> --service=<service>` | `--use-case=<use-case>` |
| `nest-local-dev` | `docker-compose.yml` + `.env` | `--service=<service>` | `--port=<port> --dbPort=<port>` |
| `nest-health` | Health controller + terminus | `--service=<service>` | `--module=<module>` |

For local development setup (Docker Compose + env files), use `nest-local-dev`:

```bash
pnpm nx g @nx-clean-architecture/plugin:nest-local-dev --service=customers --no-interactive
```

It creates `docker-compose.yml` for PostgreSQL and `.env`/`.env.example` files. Pass `--port` and `--dbPort` to override defaults.

For health and readiness endpoints, use `nest-health`:

```bash
pnpm nx g @nx-clean-architecture/plugin:nest-health --service=customers --no-interactive
```

It adds a health controller with `@nestjs/terminus` and registers it in `app.module.ts`.

For a complete vertical slice, use `nest-feature`:

```bash
pnpm nx g @nx-clean-architecture/plugin:nest-feature \
  --service=customers --module=customers --entity=customer \
  --useCase=create-customer --kind=command --no-interactive
```

It creates or reuses the module, then generates errors, entity, repository and use case. `--repository` defaults to `--entity`. Add `--controller=true` for an HTTP controller, or `--persistence=true` for MikroORM entity, mapper and repository adapter; persistence requires a service created with `nest-service`.

All commands run as `pnpm nx g @nx-clean-architecture/plugin:<generator> ... --no-interactive`.
