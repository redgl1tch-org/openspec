# Reusable packages

Read when impact, design or apply involves libraries, Result reuse, generated clients or package extraction.

## Extraction

Before extraction, identify the responsibility, actual consumers, why the code cannot stay local, public API, dependencies and verification. Require demonstrated reuse or a cross-cutting responsibility. Avoid speculative abstractions and re-export-only wrappers. Simple libraries need no artificial domain layers.

## Existing projects

Inspect the workspace for an existing `packages/shared/arch` package, another existing Result package, and an existing generated client of the service in scope. Reuse those projects. A typed `Result` is the use-case contract; a new shared `arch` package is not a default first project. Create `packages/shared/arch` only when this change needs `Result` or another generic TypeScript primitive and no reusable `arch` or Result package exists. Do not create `packages/shared/result`. Create a generated client under `packages/frontend/api-clients/<service-name>/` only when a frontend in this change consumes that HTTP service. Create a missing client package with the api-client generator. Do not copy example project names or tags as if they were discovered in the workspace. Cite whether each proposed package already exists.

## Package contract

Each package is an Nx project. Provide `package.json`, inherited `tsconfig.json`, public `src/index.ts`, implementation in `src/lib/`, colocated tests and a `README.md` with purpose, API and usage. Declare dependencies directly, use pnpm `workspace:` references internally and avoid unnecessary transitive dependencies.

When emitting declarations with TypeScript 6 or later, set explicit `rootDir` and `sourceMap`. Align generated Angular client tsconfigs with the DOM libraries and declaration emit required by their consumers.

Each package still keeps its own `README.md`. Workspace, library and design-system documentation for people also lives in the Zensical project at `docs/`. Follow [docs.md](documentation/docs.md). Do not create `packages/docs`.

## Catalog

| Path | Responsibility | Constraints |
| --- | --- | --- |
| `packages/frontend/design-system/` and `packages/frontend/ui/` | Required when a change creates or extends Angular UI. Consult `art-director`. | `ui` may depend on `design-system`. Applications depend on `ui`. `packages/frontend/ui` holds primitive components only. |
| `packages/frontend/` | Other business-independent UI, pipes, directives, localization or technical services. | Consult `frontend-engineer`, target WCAG 2.2 AA and provide Storybook documentation and interaction tests. |
| `packages/frontend/api-clients/<service-name>/` | One project per generated Angular client. | Generate with `@nestjs/swagger` then `ng-openapi` unless the workspace already uses another generator. Only infrastructure adapters import clients. Never edit generated code. Regeneration belongs to `frontend-engineer`. |
| `packages/backend/` | NestJS or MikroORM integrations, logging, configuration, observability and common HTTP concerns. | No service-specific business logic. Consult `backend-engineer`. |
| `packages/shared/arch/` | Default shared TypeScript library for `Result` and other generic primitives. | No external I/O, platform frameworks, Node-only or browser-only APIs, business entities, DTOs or persistence models. Other `packages/shared/` libraries stay limited to the same primitive constraints. |

## OpenAPI and clients

- Cookie session consumers must still wire credentials in the application. Consult `frontend-engineer`.
- Prefer a Nest webpack/SWC build entry that writes the OpenAPI document. Plain `tsx` against decorated Nest modules often lacks emitDecoratorMetadata and can pull native modules incorrectly. Keep Node natives such as `pg` external (`mergeExternals: true` when extending Nest webpack).
- Put `ng-openapi` config in `.mjs` when a `.ts` config fights `rootDir`. Place `clientName` on the generator config root, not inside nested `options`, unless the installed generator docs say otherwise.
- Align the client library tsconfig with Angular DOM libs, `rootDir`, declaration and `sourceMap`. Ignore `src/generated/**` in ESLint. Make the client generate target depend on the service OpenAPI generate target.
- If generation cannot resolve a workspace package, register that package path for the generator. Verify compatibility before regenerating Angular clients.
