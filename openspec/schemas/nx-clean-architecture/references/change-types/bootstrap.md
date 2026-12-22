# Bootstrap

## Identify

Identify the new app, service or library, its owner, path, Nx tags and consumers. Use this schema's stack: Angular applications, NestJS microservices, MikroORM, PostgreSQL, strict TypeScript, typed Result contracts, and Angular clients generated from OpenAPI. Do not ask which framework, ORM or database to use. Check for an existing project before scaffolding. Plan pnpm workspace membership, dependency declarations, shared configuration and applicable targets.

## Minimum scope

Specify the smallest useful initial behavior and smoke tests. Confirm project discovery, import boundaries, build and integration with the workspace. Do not generate unused layers, packages or dependencies. Create `packages/shared/arch` or a generated client only when this change has real consumers for them. Do not create `packages/shared/result`.

## Scaffold

Scaffold with the concrete `pnpm nx g … --no-interactive` recipes and post-generate checklist in `references/architecture/monorepo.md`. Generators alone are not done: repair typecheck, proxy HTML bypass, Playwright harness, Storybook emit and MikroORM runtime config before claiming bootstrap complete.

## Guides

| Creates | Read |
| --- | --- |
| Any scaffolded project | `references/architecture/monorepo.md` |
| Angular application | `references/architecture/design-system.md`, `references/architecture/frontend.md` |
| NestJS service | `references/architecture/microservices.md`, `references/architecture/packages.md` |
| Any bootstrap | `references/architecture/docs.md` |

When this change creates an Angular application, first reuse or create `packages/frontend/design-system` with the `design-system` skill, then `packages/frontend/ui` with the minimum catalog from `references/architecture/design-system.md`, then the application. Place pages under `apps/<app-name>/src/app/pages/<page>/` and feature code under `modules/<module>/`. Enable `@angular/localize` for user-facing text. Do not scaffold the application UI before those libraries exist. Register each `provide-<module>.ts` once per shared injector tree. Follow `references/architecture/frontend.md` and `references/architecture/design-system.md`.

When this change creates a NestJS service, put service-wide MikroORM wiring under `src/core/persistence/` with `forRootAsync` and runtime env, generate OpenAPI with `@nestjs/swagger` through a compiled entry, mount Swagger UI at `/docs` and OpenAPI JSON at `/docs-json` in `main.ts` outside production, and add Testcontainers integration against PostgreSQL. Follow `references/architecture/microservices.md` and `references/architecture/packages.md`.

Cite whether `docs/` exists. If it is missing, create or reuse the Zensical project at `docs/` in this change. Follow `references/architecture/docs.md`. Do not choose another documentation generator. Minimum first content is `docs/content/index.md` and `docs/content/workspace/`. Add app or microservice sections for projects that already exist or that this change creates.
