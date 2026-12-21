# Bootstrap

Identify the new app, service or library, its owner, path, Nx tags and consumers. Use this schema's stack: Angular applications, NestJS microservices, MikroORM, PostgreSQL, strict TypeScript, typed Result contracts, and Angular clients generated from OpenAPI. Do not ask which framework, ORM or database to use. Check for an existing project before scaffolding. Plan pnpm workspace membership, dependency declarations, shared configuration and applicable targets.

Specify the smallest useful initial behavior and smoke tests. Confirm project discovery, import boundaries, build and integration with the workspace. Do not generate unused layers, packages or dependencies. Create `packages/shared/arch` or a generated client only when this change has real consumers for them. Do not create `packages/shared/result`.

When this change creates an Angular application, first reuse or create `packages/frontend/design-system` with the `design-system` skill, then `packages/frontend/ui` with primitive components only, then the application. Place pages under `apps/<app-name>/src/app/pages/<page>/` and feature code under `modules/<module>/`. Do not scaffold the application UI before those libraries exist.
