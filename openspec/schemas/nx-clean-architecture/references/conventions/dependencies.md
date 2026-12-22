# Dependency checks

Read during impact analysis or when a new import edge is proposed.

## Tags and platforms

Apply `@nx/enforce-module-boundaries` to the project's platform and type tags. No project imports an app or microservice. For workspace libraries:

- Frontend may import frontend and shared.
- Backend may import backend and shared.
- Shared may import shared only.

## Imports

Reject cycles and deep imports. Use public package names across projects, relative imports within a module and public `index.ts` entry points between modules. Prefer named exports, `import type` and automatic import ordering. Avoid internal barrel files.

## Modules inside a project

Modules are folders, not Nx projects. Use ESLint import restrictions inside each project. Allow synchronous collaboration through published contracts and use cases, or asynchronous collaboration via events. Follow [events.md](../architecture/events.md). Do not reach into another module's repositories, state or persistence. Never share business entities across contexts. Pages may import module public entry points and `packages/frontend/ui` primitives.

## Isolated docs

`docs` declares `platform:docs`, `type:docs` and `scope:shared`. No application, microservice or library imports `docs`. `docs` imports no application, microservice or library. `@nx/enforce-module-boundaries` treats `platform:docs` as isolated from frontend, backend and shared code projects.

## On violation

For a violation, identify the offending edge, impact and smallest compatible alternative. Document the decision rather than expanding the change into a workspace rewrite.
