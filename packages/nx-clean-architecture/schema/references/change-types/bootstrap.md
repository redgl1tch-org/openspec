# Bootstrap

Read when the proposal change type is `bootstrap`.

## Identify

Identify the new app, service or library, its owner, path, Nx tags and consumers. Use the stack from project context. Check for an existing project before scaffolding. Plan pnpm workspace membership, dependency declarations, shared configuration and applicable targets.

## Minimum scope

Specify the smallest useful initial behavior and smoke tests. Confirm project discovery, import boundaries, build and workspace integration. Generate a layer, package or dependency only when this change has a consumer. Result packages and generated clients follow `workspace-engineer`.

## Scaffold

Consult `workspace-engineer` and run the matching `@nx-clean-architecture/plugin` generator. If the plugin is missing, pause and reinstall the schema.

## Guides

| Creates | Consult |
| --- | --- |
| Any scaffolded project | `workspace-engineer` |
| Angular application | `art-director`, `frontend-engineer` |
| NestJS service | `backend-engineer`, `workspace-engineer` |
| Any bootstrap | `workspace-engineer` |

When this change creates an Angular application, reuse or create the design-system and UI libraries in the order from `art-director` before application UI. Consult `frontend-engineer` for Angular 22, pages, modules, Signal Forms, the module facade and `@angular/localize`. After the Angular project exists, `frontend-engineer` runs the matching `@nx-clean-architecture/plugin` feature generators.

When this change creates a NestJS service, consult `backend-engineer` for NestJS 12, layout, MikroORM 7 `forRootAsync`, compiled OpenAPI, module tags, artifact cards and non-production `/docs`. Consult `workspace-engineer` for generated clients when a frontend in this change consumes the service. Add Testcontainers integration against PostgreSQL. After the Nest project exists, backend-engineer runs the matching @nx-clean-architecture/plugin feature generators.

Cite whether `docs/` exists. If it is missing, create or reuse the Zensical project at `docs/` in this change. Consult `workspace-engineer`. Minimum first content is `docs/content/index.md` and `docs/content/workspace/`. Add app or microservice sections for projects that already exist or that this change creates. Write `nav` as a list under `[project]`. Do not write `[project.nav]`.
