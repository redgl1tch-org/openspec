# Changelog

Release versions are semantic. The schema YAML `version` is an independent integer revision. This tree uses schema revision `12`.

## Unreleased

- Align `nx-clean-architecture` with schema revision `12`. Artifact instructions and templates are shorter. References stay on demand, with conditional routing and `references/README.md` as the index. Approval gates, the eight-artifact graph, checker and archive wrapper are unchanged.
- Align `nx-clean-architecture` with schema revision `11`. `packages/frontend/ui` includes a minimum primitive catalog: Button, Link, Card, Input, Textarea, Select, Checkbox, Radio and Alert. Creating or extending Angular UI fills missing catalog primitives before application screens. `references/architecture/design-system.md` owns the catalog.
- Align `nx-clean-architecture` with schema revision `10`. NestJS microservices serve Swagger UI at `/docs` and OpenAPI JSON at `/docs-json` outside production. Production does not mount those routes. Compiled OpenAPI generation for Angular clients is unchanged.
- Align `nx-clean-architecture` with schema revision `9`. Record concrete `pnpm nx g` scaffolding recipes and a post-generate checklist for Angular typecheck overrides, HTML proxy bypass, Playwright without the Nx `.mts` preset, Storybook emit outside `src`, MikroORM `forRootAsync`, and OpenAPI/`ng-openapi` generation pitfalls learned from the first NEXUS slice.
- Align `nx-clean-architecture` with schema revision `8`. Consumer workspaces document themselves in one Zensical Nx project at `docs/`. Apps and microservices have technical, engineering and product sections. Shared libraries, design system and setup live under `docs/content/workspace/`. If `docs/` is missing, the current change creates or reuses it.
- Align `nx-clean-architecture` with schema revision `7`. MikroORM service wiring lives under `src/core/persistence/`. Integration and e2e use Testcontainers or real PostgreSQL. OpenAPI uses `@nestjs/swagger` and Angular clients use `ng-openapi`. User-facing Angular text uses `@angular/localize`.
- Align `nx-clean-architecture` with schema revision `6` after the org simulation. Feature code lives under `modules/`, Angular pages live under `apps/<app>/src/app/pages/<page>/`, shared primitives live in `packages/shared/arch`, and `packages/frontend/ui` holds primitive components only. After explicit human approval, write `Approved by` with `gh api user --jq .login`.
- Revalidate the ten `nx-clean-architecture` acceptance scenarios on Nx 24.1.1 against schema revision 5. Recorded result: 10 passed, 0 failed, 0 blocked.
- Make `bin/check-change.mjs --for archive` read verification result statuses, so restored evidence can mention a former `BLOCKED` check. Document Playwright config repair, Nest Vitest decorator metadata, OpenAPI workspace-package resolution, and wrapper `--yes` for non-TTY spec updates.
- Add schema revision `5` checker and archive wrapper. `bin/check-change.mjs` rejects empty or self-approved `scope-approval.md` and `implementation-approval.md`. `bin/archive-change.mjs` runs that check with `--for archive` and refuses verification results still `PENDING`, `BLOCKED` or `FAILED`. Native `openspec archive --yes` still bypasses the wrapper.
- Align `nx-clean-architecture` guidance with schema revision `4`. Unit tests follow each project's Nx `test` target. Angular domains compose with `provide-<domain>.ts`. Design-system libraries stay at `packages/frontend/design-system` and `packages/frontend/ui`. `references/architecture/events.md` reuses an existing broker and defaults to Redis with the NestJS microservices transporter when a change needs events and the workspace has none. Design keeps a required core and omits sections that do not apply to the change type.
- Harden `nx-clean-architecture` approval gates with schema revision `3`. `scope-approval.md` blocks specs and design until it exists. `implementation-approval.md` blocks apply until it exists. Instructions require a human approver and forbid agent self-approval. Archive review stays on `operations.archive` and the `review-verification` lifecycle action.
- Align `nx-clean-architecture` with OpenSpec 2.4.1: schema revision `2`, short stack reminder in instructions, full stack in `context`, `references/` resolved through `openspec schema which`, and proposal/specs/tasks instructions that follow `openspec validate --strict`. Consumer config and the new preset carry `rules`, `operations` and a `review-verification` archive lifecycle action. `install.sh` still copies the schema folder and now merges that config without replacing existing keys.
- Require a decided `packages/frontend/design-system` and a consuming `packages/frontend/ui` library before creating or extending Angular UI. Decide the design system with the `design-system` skill and use `ui-ux-pro-max` for frontend interface tasks. Install both skills with `nx-clean-architecture`.
- Fix `nx-clean-architecture` so agents assume Angular, NestJS, MikroORM, PostgreSQL, typed Result contracts and generated Angular clients instead of asking for a stack. Reuse existing Result packages and API clients; create them only when this change has real consumers. Record the stack in consumer `openspec/config.yaml` context during install, including when `context:` already holds other notes.
- Add `install.sh` to install the latest OpenSpec CLI, project skills from skills.sh, and a selected custom schema. `nx-clean-architecture` creates an Nx workspace with `pnpx create-nx-workspace@latest` when the current directory is not already Nx.
- Use Gum for installer prompts and status, and install Gum automatically when it is missing.
- Enter the newly created Nx workspace even when sibling directories already contain `nx.json`.
- Add the `nx-clean-architecture` schema, six templates and sixteen guidance references.
- Test OpenSpec 2.4.1, including `skip_specs: true` reported as `skipped`.

## Reviewing an upstream fork

1. Fork the current `spec-driven` schema under a temporary name.
2. Compare artifact IDs, templates and instructions with this folder.
3. Adopt an upstream change only after the eight-artifact graph, `skip_specs` path and `schema which` reference routes still hold.
