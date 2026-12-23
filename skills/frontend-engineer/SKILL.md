---
name: frontend-engineer
description: Plans and implements Angular applications, modules, pages, generated clients, localization, proxies, and frontend tests. Use when a change creates or extends an Angular app, consumes an HTTP client, or changes application UI, state, or e2e flows.
---

# Frontend engineer

Consult this skill during planning and apply when the work owns an Angular application, generated client consumption, app Playwright/e2e, or app Zensical pages.

## Hard rules

- Do not create or extend Angular UI until `packages/frontend/design-system` and `packages/frontend/ui` exist with the minimum catalog. Consult `art-director` first.
- Pages live under `apps/<app>/src/app/pages/<page>/`. Modules compose with `provide-<module>.ts`.
- User-facing text uses `@angular/localize`.
- Only infrastructure adapters import generated clients. Never edit generated code.
- Interface, layout, accessibility or interaction work uses the `frontend-design` skill and the decided design system. If `frontend-design` is missing, report `npx skills add https://github.com/anthropics/skills --skill frontend-design --copy` and pause.
- If this skill is missing from `.agents/skills/frontend-engineer/SKILL.md`, report that path and pause.
- Do not invent tokens or UI.

## When to read references

- Angular application code: [references/architecture.md](references/architecture.md)
- Frontend tests: [references/testing.md](references/testing.md)
- App docs pages: the matching template under [references/documentation/](references/documentation/)

## Other skills

- Design system, primitive catalog and Storybook: `art-director`
- NestJS contracts and OpenAPI: `backend-engineer`
- Nx scaffolding, client package creation and docs project: `workspace-engineer`
- Shared TypeScript, naming, error handling, Git and TDD stay in the installed schema references.
