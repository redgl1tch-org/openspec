---
name: backend-engineer
description: Plans and implements NestJS microservices, MikroORM persistence, OpenAPI, Testcontainers, events, and service documentation. Use when a change creates or touches a backend service, HTTP contract, PostgreSQL schema, or Redis events.
---

# Backend engineer

Consult this skill during planning and apply when the work owns a NestJS service, MikroORM wiring, OpenAPI, Testcontainers checks, events, `packages/backend/`, or service Zensical pages.

## Hard rules

- Keep each service independently deployable. Feature code lives under `modules/<module>/`.
- Inspect `@nestjs/core`. If the workspace is below NestJS 12, pause NestJS service work and require an upgrade to NestJS 12. Do not apply a compatibility subset.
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

- Service layout, MikroORM wiring, Swagger runtime, transactions or migrations: [references/microservices.md](references/microservices.md)
- Domain entity, value object, repository contract or module errors: [references/domain.md](references/domain.md)
- Command or query: [references/application.md](references/application.md)
- Controller, DTO or OpenAPI operation metadata: [references/http.md](references/http.md)
- ORM entity, MikroORM repository or persistence mapper: [references/persistence.md](references/persistence.md)
- Nest `<module>.module.ts`: [references/module.md](references/module.md)
- Events published or consumed: [references/events.md](references/events.md)
- Backend tests: [references/testing.md](references/testing.md)
- Service docs pages: the matching template under [references/documentation/](references/documentation/)

## Other skills

- Nx scaffolding and generated-client package creation: `workspace-engineer`
- Angular consumers and client regeneration: `frontend-engineer`
- Shared TypeScript, naming, error handling, Git and TDD stay in the installed schema references.
