---
name: workspace-engineer
description: Plans and implements Nx workspace layout, tags, scaffolding, package extraction, import boundaries, and Zensical docs project setup. Use when a change touches nx.json, pnpm workspace files, shared packages, docs/, or the final integration wave.
---

# Workspace engineer

Consult this skill during planning and apply when the work owns Nx workspace structure, shared packages, import boundaries, the Zensical `docs/` project, Home or Workspace pages, or the final integration wave.

## Hard rules

- Use the stack from project context. A missing plugin or project is work to plan.
- Create workspace projects only with `pnpm nx g @nx-clean-architecture/plugin:<generator> --no-interactive`.
- If `@nx-clean-architecture/plugin` is unavailable, report the missing dependency and pause. Do not call `@nx/angular:application`, `@nx/nest:application` or other official project generators for these types.
- Reuse `packages/shared/arch` or another Result package. Do not create `packages/shared/result`.
- Keep `docs/` as the Zensical project. Do not create `packages/docs`.
- One owner for lockfiles, root manifests, public package indexes and `docs/` project config.
- If this skill is missing from `.agents/skills/workspace-engineer/SKILL.md`, report that path and pause.

## When to read references

- Impact, scaffolding, tags, and the scaffold catalog: [references/monorepo.md](references/monorepo.md)
- Libraries, Result reuse, generated-client package rules or extraction: [references/packages.md](references/packages.md)
- Import boundaries: [references/dependencies.md](references/dependencies.md)
- `docs/` missing or Zensical project/Home/Workspace pages may change: [references/documentation/docs.md](references/documentation/docs.md), then only the selected Home or Workspace template

## Other skills

- Angular application code: `frontend-engineer`
- NestJS services, OpenAPI runtime or events: `backend-engineer`
- Design system, `packages/frontend/ui` catalog or Storybook: `art-director`
- Shared TypeScript quality, naming, Git workflow, TDD cycle and cross-platform failure rules stay in the installed schema references; Nx package and documentation guidance lives in this skill.
