# Guidance router

`references/` is not loaded automatically. Resolve the schema path with `openspec schema which nx-clean-architecture --json` and open only the shared files the current instruction selects. Platform-specific implementation and verification details live in project skills under `.agents/skills/<name>/SKILL.md`; use both the relevant skill and shared references when a task crosses those concerns.

| Read when | Consult |
| --- | --- |
| Matching change type | `change-types/<type>.md` |
| Impact analysis, scaffolding, tags, packages or import boundaries | `workspace-engineer` |
| Angular application code, generated-client consumption or artifact cards | `frontend-engineer` |
| Angular UI, design system, catalog or Storybook | `art-director` |
| NestJS service, OpenAPI runtime, MikroORM, events or artifact cards | `backend-engineer` |
| `docs/` missing or Zensical project/Home/Workspace pages may change | `workspace-engineer` |
| App Zensical pages | `frontend-engineer` |
| Service Zensical pages | `backend-engineer` |
| Shared TypeScript compiler and code-quality rules | `conventions/typescript.md` |
| Names and comments | `conventions/naming.md` |
| Commits, branches, worktrees or Git baseline | `conventions/git.md` |
| Cross-platform failure rules and atomicity | `conventions/error-handling.md` |
| Any implementation or verification plan | `testing/tdd.md`, `testing/quality-gates.md`; use the relevant skill for platform checks |
| Writing tasks or applying a plan | `parallelization.md` |

If a required skill or file is missing, report its path and pause the affected work.
