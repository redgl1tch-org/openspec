# Reusable packages

Before extraction, identify the responsibility, actual consumers, why the code cannot stay local, public API, dependencies and verification. Require demonstrated reuse or a cross-cutting responsibility. Avoid catch-all utilities, speculative abstractions and re-export-only wrappers. Simple libraries need no artificial domain layers.

Inspect the workspace for an existing Result package and for an existing generated client of the service in scope. Reuse those projects. A typed `Result` is the use-case contract; a new shared Result package is not a default first project. Create one only when this change adds use-case contracts and no reusable Result package exists. Create a generated client under `packages/frontend/api-clients/<service-name>/` only when a frontend in this change consumes that HTTP service. Do not copy example project names or tags as if they were discovered in the workspace. Cite whether each proposed package already exists.

Each package is an Nx project. Provide `package.json`, inherited `tsconfig.json`, public `src/index.ts`, implementation in `src/lib/`, colocated tests and a `README.md` with purpose, API and usage. Declare dependencies directly, use pnpm `workspace:` references internally and avoid unnecessary transitive dependencies.

- `packages/frontend/design-system/` and `packages/frontend/ui/` are required when a change creates or extends Angular UI. They are workspace prerequisites, not speculative extractions. Follow [design-system.md](design-system.md). `ui` may depend on `design-system`. Applications depend on `ui`.
- `packages/frontend/`: other business-independent UI, pipes, directives, localization or technical services. Follow the [Angular UI rules](frontend.md), target WCAG 2.2 AA and provide Storybook documentation and interaction tests.
- `packages/frontend/api-clients/<service-name>/`: one project per generated Angular client. Automate reproducible OpenAPI generation. Only infrastructure adapters import clients. Never edit generated code manually.
- `packages/backend/`: NestJS or MikroORM integrations, logging, configuration, observability and common HTTP concerns. No service-specific business logic.
- `packages/shared/`: pure TypeScript primitives such as `Result`. No external I/O, platform frameworks, Node-only or browser-only APIs, business entities, DTOs or persistence models.
