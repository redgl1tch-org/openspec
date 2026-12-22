# Feature

## Problem

Describe the actor, intended outcome, failure paths and measurable success criteria. Reuse existing capability paths. Follow one objective through all affected projects rather than splitting proposals by layer.

## Contracts

Identify contract changes and consumers. Order provider changes, contract checks, client generation and consumer integration when a frontend in this change consumes the HTTP service. Generate OpenAPI with `@nestjs/swagger` and regenerate the Angular client with `ng-openapi`. Reuse an existing generated client. Follow `references/architecture/packages.md` for generation pitfalls.

## Guides

When scaffolding new projects in the same feature, use the Nx recipes and post-generate checklist in `references/architecture/monorepo.md`.

| Applies when | Read |
| --- | --- |
| Contracts or generated clients change | `references/architecture/packages.md` |
| New projects are scaffolded | `references/architecture/monorepo.md` |
| Angular UI is added or extended | `references/architecture/design-system.md` |
| Any feature | `references/architecture/docs.md` |

When this change adds or extends Angular UI, reuse an existing design system and UI library. If either is missing, create `packages/frontend/design-system` and then `packages/frontend/ui` before application UI work. Keep `packages/frontend/ui` limited to primitive components and complete the minimum catalog from `references/architecture/design-system.md`. Put product UI in the owning module and pages under `apps/<app-name>/src/app/pages/<page>/`. Internationalize new user-facing text with `@angular/localize`. Interface tasks use the `ui-ux-pro-max` skill with `--stack angular`.

Cite whether `docs/` exists and create or reuse it when missing. When this change alters observable product behavior, a public contract, setup, or the way a person works in an app, service or the workspace, update the matching Zensical pages under `docs/content/` in the same task groups as that work. Follow `references/architecture/docs.md`.

## Evidence

Link each scenario to test-first tasks and evidence, including end-to-end checks for critical flows against PostgreSQL.
