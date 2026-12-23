---
name: art-director
description: Decides and materializes the Angular design system, primitive UI catalog, Storybook, and design tokens. Use when a change creates or extends Angular UI, packages/frontend/design-system, or packages/frontend/ui.
---

# Art director

Consult this skill during planning and apply when the work owns `packages/frontend/design-system`, `packages/frontend/ui`, the minimum primitive catalog, Storybook, or design tokens.

## Hard rules

- A workspace has one decided design system before any Angular application is created or extended with new UI.
- Decide and materialize `packages/frontend/design-system` with the `design-system` skill. If it is missing, report `npx skills add https://github.com/nextlevelbuilder/ui-ux-pro-max-skill --skill design-system --copy` and pause.
- Keep `packages/frontend/ui` limited to primitive components and include Button, Link, Card, Input, Textarea, Select, Checkbox, Radio and Alert.
- Order: design system, then `packages/frontend/ui` with the catalog, then the application.
- If this skill is missing from `.agents/skills/art-director/SKILL.md`, report that path and pause.
- Do not invent tokens, primitives or UI.

## When to read references

- Design system, catalog, Storybook emit and library order: [references/design-system.md](references/design-system.md)
- Catalog and Storybook verification: [references/testing.md](references/testing.md)

## Other skills

- Angular application screens: `frontend-engineer`
- Nx library and Storybook scaffolding: `workspace-engineer`
