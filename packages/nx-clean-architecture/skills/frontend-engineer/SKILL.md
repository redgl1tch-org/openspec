---
name: frontend-engineer
description: Plans and implements Angular applications, modules, pages, generated clients, localization, proxies, and frontend tests. Use when a change creates or extends an Angular app, consumes an HTTP client, or changes application UI, state, or e2e flows.
---

# Frontend engineer

Consult this skill during planning and apply when the work owns an Angular application, generated client consumption, app Playwright/e2e, or app Zensical pages.

## Hard rules

- Do not create or extend Angular UI until `packages/frontend/design-system` and `packages/frontend/ui` exist with the minimum catalog. Consult `art-director` first.
- Inspect `@angular/core`. If the workspace is below Angular 22, pause Angular UI work and require an upgrade to Angular 22. Do not apply a compatibility subset.
- Create Angular feature artifacts only with `pnpm nx g @nx-clean-architecture/plugin:<generator> --no-interactive`.
- If `tools/nx-clean-architecture/package.json` is missing, report that path and pause. Do not call `@nx/angular:component` or other official Angular artifact generators for these types.
- Use `pnpm nx g @nx-clean-architecture/plugin:angular-module`, `pnpm nx g @nx-clean-architecture/plugin:angular-page` and `pnpm nx g @nx-clean-architecture/plugin:angular-command` with `--app=<app>` and `--no-interactive`. The full catalog is in [references/architecture.md](references/architecture.md).
- Pages live under `apps/<app>/src/app/pages/<page>/`. Modules compose with `provide-<module>.ts`.
- User-facing text uses `@angular/localize`.
- Only infrastructure adapters import generated clients. Never edit generated code.
- New and touched forms use Signal Forms. Application state uses the module facade unless that module already uses another store.
- Interface, layout, accessibility or interaction work uses the `frontend-design` skill and the decided design system. If `frontend-design` is missing, report `npx skills add https://github.com/anthropics/skills --skill frontend-design --copy` and pause.
- If this skill is missing from `.agents/skills/frontend-engineer/SKILL.md`, report that path and pause.
- Do not invent tokens or UI.

## When to read references

Load only the cards this change needs.

- App layout, i18n, credentialed HTTP or proxy: [references/architecture.md](references/architecture.md)
- Domain model, repository contract or module errors: [references/domain.md](references/domain.md)
- Command or query: [references/application.md](references/application.md)
- HTTP repository, mapper or generated-client adapter: [references/infrastructure.md](references/infrastructure.md)
- Facade, Signals state or `provide-<module>.ts`: [references/state.md](references/state.md)
- Page, module UI or form: [references/ui.md](references/ui.md)
- Frontend tests: [references/testing.md](references/testing.md)
- App docs pages: the matching template under [references/documentation/](references/documentation/)

## Other skills

- Design system, primitive catalog and Storybook: `art-director`
- NestJS contracts and OpenAPI: `backend-engineer`
- Nx scaffolding, client package creation and docs project: `workspace-engineer`
- Shared TypeScript quality, naming, Git workflow, TDD cycle and cross-platform failure rules stay in the installed schema references; Angular-specific guidance lives in this skill.
