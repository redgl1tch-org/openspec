---
name: backend-engineer
description: Plans and implements NestJS microservices, MikroORM persistence, OpenAPI, Testcontainers, events, cron jobs, and service documentation. Use when a change creates or touches a backend service, HTTP contract, PostgreSQL schema, Redis events, or scheduled work.
---

# Backend engineer

Consult this skill during planning and apply when the work owns a NestJS service, MikroORM wiring, OpenAPI, Testcontainers checks, events, `packages/backend/`, or service Zensical pages.

## Hard rules

- Keep each service independently deployable. Feature code lives under `modules/<module>/`.
- Inspect `@nestjs/core`. If the workspace is below NestJS 12, pause NestJS service work and require an upgrade to NestJS 12. Do not apply a compatibility subset.
- Create Nest feature artifacts only with `pnpm nx g @nx-clean-architecture/plugin:<generator> --no-interactive`.
- If `tools/nx-clean-architecture/package.json` is missing, report that path and pause. Do not call `@nestjs/schematics`, `@nx/nest:resource` or other official Nest artifact generators for these types.
- Use `pnpm nx g @nx-clean-architecture/plugin:nest-module`, `pnpm nx g @nx-clean-architecture/plugin:nest-controller` and `pnpm nx g @nx-clean-architecture/plugin:nest-command` with `--service=<service>` and `--no-interactive`. The full catalog is in [references/architecture.md](references/architecture.md).
- Inspect `@mikro-orm/core` when the service uses MikroORM. If it is below MikroORM 7, pause and require the upgrade.
- If the service uses TypeORM, Prisma or another ORM, pause unless that service already uses it. New services use MikroORM 7.
- Keep MikroORM wiring under `src/core/persistence/` with runtime env (`forRootAsync`).
- Domain entities are classes with invariants. Persistence entities stay in infrastructure.
- Generate OpenAPI with `@nestjs/swagger`. Tag each business operation with its module folder name.
- Serve Swagger UI at `/docs` and OpenAPI JSON at `/docs-json` outside production.
- Prove integration against PostgreSQL with Testcontainers. An in-memory fake is not evidence.
- Reuse an existing broker. Add Redis only when this change needs events and the workspace has none.
- If this skill is missing from `.agents/skills/backend-engineer/SKILL.md`, report that path and pause.

## When to read references

Load only the cards this change needs.

- Service layout, MikroORM wiring, Swagger runtime, transactions or migrations: [references/architecture.md](references/architecture.md)
- Domain entity, value object, repository contract or module errors: [references/domain.md](references/domain.md)
- Command or query: [references/application.md](references/application.md)
- Controller, DTO or OpenAPI operation metadata: [references/http.md](references/http.md)
- ORM entity, MikroORM repository or persistence mapper: [references/persistence.md](references/persistence.md)
- Nest `<module>.module.ts`: [references/module.md](references/module.md)
- Events published or consumed: [references/events.md](references/events.md)
- Cron jobs and scheduled work: [references/cron.md](references/cron.md)
- Backend tests: [references/testing.md](references/testing.md)
- Service docs pages: the matching template under [references/documentation/](references/documentation/)

## Other skills

- Nx scaffolding and generated-client package creation: `workspace-engineer`
- Angular consumers and client regeneration: `frontend-engineer`
- Shared TypeScript quality, naming, Git workflow, TDD cycle and cross-platform failure rules stay in the installed schema references; NestJS-specific guidance lives in this skill.
