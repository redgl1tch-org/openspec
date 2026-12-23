# Bootstrap

Read when the proposal change type is `bootstrap`.

## Identify

Identify the new app, service or library, its owner, path, Nx tags and consumers. Use the stack from project context. Check for an existing project before scaffolding. Plan pnpm workspace membership, dependency declarations, shared configuration and applicable targets.

## Minimum scope

Specify the smallest useful initial behavior and smoke tests. Confirm project discovery, import boundaries, build and workspace integration. Generate a layer, package or dependency only when this change has a consumer. Result packages and generated clients follow [packages.md](../architecture/packages.md).

## Scaffold

Use the `pnpm nx g … --no-interactive` recipes and post-generate checklist in [monorepo.md](../architecture/monorepo.md). Generators alone are not done.

## Guides

| Creates | Read |
| --- | --- |
| Any scaffolded project | [monorepo.md](../architecture/monorepo.md) |
| Angular application | [design-system.md](../architecture/design-system.md), [frontend.md](../architecture/frontend.md) |
| NestJS service | [microservices.md](../architecture/microservices.md), [packages.md](../architecture/packages.md) |
| Any bootstrap | [docs.md](../documentation/docs.md) |

When this change creates an Angular application, reuse or create the design-system and UI libraries in the order from [design-system.md](../architecture/design-system.md) before application UI. Follow [frontend.md](../architecture/frontend.md) for pages, modules and `@angular/localize`.

When this change creates a NestJS service, follow [microservices.md](../architecture/microservices.md) for layout, MikroORM `forRootAsync`, compiled OpenAPI, module tags and non-production `/docs`. Follow [packages.md](../architecture/packages.md) for generated clients when a frontend in this change consumes the service. Add Testcontainers integration against PostgreSQL.

Cite whether `docs/` exists. If it is missing, create or reuse the Zensical project at `docs/` in this change. Follow [docs.md](../documentation/docs.md). Minimum first content is `docs/content/index.md` and `docs/content/workspace/`. Add app or microservice sections for projects that already exist or that this change creates. Write `nav` as a list under `[project]`. Do not write `[project.nav]`.
