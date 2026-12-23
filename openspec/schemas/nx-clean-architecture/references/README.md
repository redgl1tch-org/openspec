# Guidance router

`references/` is not loaded automatically. Resolve the schema path with `openspec schema which nx-clean-architecture --json` and open only the files the current instruction selects.

| Read when | File |
| --- | --- |
| Matching change type | `change-types/<type>.md` |
| Impact analysis, scaffolding or tags | `architecture/monorepo.md` |
| Packages, Result reuse or generated clients | `architecture/packages.md` |
| Import boundaries | `conventions/dependencies.md` |
| Angular application code | `architecture/frontend.md` |
| Angular UI, design system or Storybook emit | `architecture/design-system.md` |
| NestJS service, OpenAPI runtime or MikroORM wiring | `architecture/microservices.md` |
| `docs/` missing or Zensical pages may change | `documentation/docs.md` |
| Events published or consumed | `architecture/events.md` |
| Use-case signatures or TypeScript/tsconfig | `conventions/typescript.md` |
| Names and comments | `conventions/naming.md` |
| Commits, branches, worktrees or Git baseline | `conventions/git.md` |
| Failure mapping and atomicity | `conventions/error-handling.md` |
| Any implementation or verification plan | `testing/tdd.md`, `testing/quality-gates.md` |
| Writing tasks or applying a plan | `parallelization.md` |
| Frontend tests | `testing/frontend.md` |
| Backend tests | `testing/backend.md` |

If a required file is missing, report its path and pause the affected work.
