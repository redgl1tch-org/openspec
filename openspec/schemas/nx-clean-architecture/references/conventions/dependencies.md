# Dependency checks

Apply `@nx/enforce-module-boundaries` to the project's platform and type tags. No project imports an app or microservice. For workspace libraries:

- Frontend may import frontend and shared.
- Backend may import backend and shared.
- Shared may import shared only.

Reject cycles and deep imports. Use public package names across projects, relative imports within a domain and public `index.ts` entry points between domains. Prefer named exports, `import type` and automatic import ordering. Avoid internal barrel files.

Domains are folders, not Nx projects. Use ESLint import restrictions inside each project. Allow synchronous collaboration through published contracts and use cases, or asynchronous collaboration via events. Follow [events.md](../architecture/events.md). Do not reach into another domain's repositories, state or persistence. Never share business entities across contexts.

For a violation, identify the offending edge, impact and smallest compatible alternative. Document the decision rather than expanding the change into a workspace rewrite.
